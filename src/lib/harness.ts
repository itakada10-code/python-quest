// 学習者のコードを動かすPython側の仕組み。
// - 標準出力とエラーを捕まえる
// - input() には、ステージで決めた文字を順番に渡す
// - 終わらないくり返し（無限ループ）は、時間切れで止める
const USER_FILENAME = '<あなたのコード>';
export const TIME_LIMIT_SEC = 3;
const MAX_OUTPUT = 5000;

export const HARNESS = `
import sys, io, time, traceback

class __PqTimeLimit(BaseException):
    pass

def __pq_run(code, inputs=(), limit=${TIME_LIMIT_SEC}):
    NAME = ${JSON.stringify(USER_FILENAME)}
    buf = io.StringIO()
    old = sys.stdout
    rest = list(inputs)
    err = None
    mon = sys.monitoring
    E = mon.events

    def fake_input(prompt=""):
        if prompt:
            print(prompt)
        if not rest:
            raise EOFError("input() に渡す文字がもうありません")
        return rest.pop(0)

    try:
        compiled = compile(code, NAME, "exec")
    except SyntaxError as e:
        return "", "".join(traceback.format_exception_only(type(e), e))

    deadline = time.monotonic() + limit

    def watch(c, *args):
        if c.co_filename == NAME and time.monotonic() > deadline:
            raise __PqTimeLimit()

    kinds = (E.LINE, E.JUMP, E.PY_START)
    mon.use_tool_id(4, "python-quest")
    for k in kinds:
        mon.register_callback(4, k, watch)
    sys.stdout = buf
    try:
        mon.set_events(4, E.LINE | E.JUMP | E.PY_START)
        exec(compiled, {"__name__": "__main__", "input": fake_input})
    except __PqTimeLimit:
        err = f"TimeLimit: {limit}秒たっても終わらなかったので、止めました"
    except BaseException as e:
        frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == NAME]
        where = f"line {frames[-1].lineno}\\n" if frames else ""
        err = where + "".join(traceback.format_exception_only(type(e), e))
    finally:
        sys.stdout = old
        mon.set_events(4, 0)
        for k in kinds:
            mon.register_callback(4, k, None)
        mon.free_tool_id(4)
    out = buf.getvalue()
    if len(out) > ${MAX_OUTPUT}:
        out = out[:${MAX_OUTPUT}] + "\\n…（長いので省略しました）"
    return out, err
`;
