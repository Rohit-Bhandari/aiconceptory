export interface Need {
  place: 'laptop' | 'nvidia' | 'gpu' | 'cpu';
  users: 'one' | 'some' | 'many';
  /** May the data go to a provider? */
  provider: boolean;
  /** Do many requests begin with the same text? */
  shared: boolean;
  goal: 'easy' | 'speed';
}

export interface Pick {
  name: string;
  why: string[];
  /** Also worth a test, or a warning. */
  also: string;
}

export function pickStack(n: Need): Pick {
  if (n.place === 'laptop') {
    if (n.goal === 'easy')
      return {
        name: 'Ollama',
        why: ['One command downloads and starts a model.', 'It chooses sensible settings for your computer.'],
        also: n.users === 'many' ? 'A laptop is too slow for many people at once. Plan a server with a GPU.' : 'llama.cpp, when you want to control every setting.',
      };
    return {
      name: 'llama.cpp',
      why: ['Runs on nearly any processor or graphics card.', 'You control the number of places, the cache and the number format.'],
      also: n.users === 'many' ? 'A laptop is too slow for many people at once. Plan a server with a GPU.' : 'Ollama, when you want less to configure. On a Mac, also MLX.',
    };
  }
  if (n.provider && n.users === 'one')
    return {
      name: 'No engine: pay per token',
      why: ['A rented GPU costs the same when nobody uses it.', 'With little traffic, a provider is far cheaper and less work.'],
      also: 'Do the sum again when the traffic grows (lesson 10.7).',
    };
  if (n.place === 'cpu')
    return {
      name: 'llama.cpp',
      why: ['It is made for running without a GPU.', 'With several places, it also serves more than one person.'],
      also: n.users === 'many' ? 'Without a GPU, many users will wait. Calculate the price of a rented GPU.' : 'vLLM also runs on processors, but its strength is on GPUs.',
    };
  if (n.place === 'nvidia' && n.goal === 'speed' && n.users === 'many' && !n.shared)
    return {
      name: 'TensorRT-LLM',
      why: ['Made by NVIDIA for its own cards.', 'Worth the effort when one model runs for months under high load.'],
      also: 'vLLM first. Switch only if your own test shows a clear gain.',
    };
  if (n.shared)
    return {
      name: 'SGLang',
      why: ['Strong at reusing beginnings that many requests share: agents, long instructions, conversations.', 'Runs on many kinds of hardware.'],
      also: 'vLLM can reuse beginnings too. Test both with your own prompts.',
    };
  return {
    name: 'vLLM',
    why: ['The usual first choice for GPU servers: many models, many kinds of hardware, a large community.', 'Continuous batching, paging and prefix caching without extra work.'],
    also: 'SGLang, as the closest alternative.',
  };
}
