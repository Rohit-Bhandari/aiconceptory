"""One question from the command line: python -m swarm.ask "A brown cluster hangs in our tree, 3 m up." """

import os
import sys

import httpx

from swarm.feature import Feature
from swarm.waterfall import draw, load

if __name__ == "__main__":
    f = Feature(httpx.Client(), url=os.environ.get("GATEWAY", "http://127.0.0.1:8000"))
    print(f.ticket(" ".join(sys.argv[1:])))
    print(draw(list(load(os.environ.get("TRACES", "traces.jsonl")).values())[-1]))
