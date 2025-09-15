const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

type Params = {
  url: string;
  delayMs?: number;
};

export async function fetchWithDelay<T>({
  url,
  delayMs = 2000,
}: Params): Promise<T> {
  await delay(delayMs);
  const res = await fetch(url);
  if (!res.ok) throw new Error("Erro na requisição");
  return res.json();
}
