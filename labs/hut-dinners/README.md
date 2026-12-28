# How many dinners tonight?

The lab of [lesson 21.14](https://aiconceptory.vercel.app/learn/production/mlops/notebook-to-production-lab): from a messy notebook (`before.ipynb`) to a tested service in a container.

A mountain hut wants to know at noon how many dinners it will need in the evening. All the data are invented.

```bash
uv sync                          # install exactly what is in uv.lock
uv run pytest                    # the tests
uv run python -m hut.train       # train, and stop if the model is not clearly better than the cook's rule
uv run uvicorn hut.service:app   # http://127.0.0.1:8000/docs
```

With Docker, after training:

```bash
docker build -t hut .
docker run -p 8000:8000 hut
```

| File | Task |
|---|---|
| `src/hut/features.py` | Turns inputs into numbers. Used by training *and* service |
| `src/hut/data.py` | Reads the file, and refuses it if something looks wrong |
| `src/hut/train.py` | Trains, takes the exam on the last summer, and saves |
| `src/hut/service.py` | Answers questions, and writes one line for each answer |
| `src/hut/monitor.py` | Five questions every morning |
| `.github/workflows/hut-dinners.yml` (at the top of the repository) | Does all of this with every change |
