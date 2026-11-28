export type Universidade = {
  id: string;
  nome: string;
  endereço: string;
};

export type UniversidadeInput = Pick<Universidade, "nome" | "endereço">;

function getEndpoint() {
  const endpoint = process.env.NEXT_PUBLIC_MOCKAPI_URL?.trim();

  if (!endpoint) {
    throw new Error(
      "Configure NEXT_PUBLIC_MOCKAPI_URL com a URL do recurso universidades no MockAPI.",
    );
  }

  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    throw new Error("NEXT_PUBLIC_MOCKAPI_URL não contém uma URL válida.");
  }

  if (url.protocol !== "https:") {
    throw new Error("A URL do MockAPI deve usar HTTPS.");
  }

  return endpoint.replace(/\/+$/, "");
}

async function request(path = "", init?: RequestInit): Promise<unknown> {
  const response = await fetch(`${getEndpoint()}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `Erro na API (${response.status}): ${detail || response.statusText}`,
    );
  }

  if (response.status === 204) {
    return undefined;
  }

  return response.json();
}

function normalizeUniversidade(value: unknown): Universidade | null {
  if (!value || typeof value !== "object") return null;
  const universidade = value as Record<string, unknown>;
  const endereço =
    universidade["endereço"] ??
    universidade["Endereço"] ??
    universidade.endereco ??
    universidade.Endereco ??
    universidade.Endereo;

  if (
    typeof universidade.id !== "string" ||
    typeof universidade.nome !== "string" ||
    typeof endereço !== "string"
  ) {
    return null;
  }

  return { id: universidade.id, nome: universidade.nome, endereço };
}

export async function listarUniversidades() {
  const result = await request();
  if (!Array.isArray(result)) {
    throw new Error(
      "A resposta do MockAPI não contém uma lista válida de universidades.",
    );
  }
  const universidades = result.map(normalizeUniversidade);
  const validUniversidades = universidades.filter(
    (universidade): universidade is Universidade => universidade !== null,
  );
  if (validUniversidades.length !== result.length) {
    throw new Error(
      "A resposta do MockAPI não contém uma lista válida de universidades.",
    );
  }
  return validUniversidades;
}

export async function criarUniversidade(data: UniversidadeInput) {
  const result = await request("", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const universidade = normalizeUniversidade(result);
  if (!universidade) {
    throw new Error("O MockAPI retornou uma universidade inválida ao cadastrar.");
  }
  return universidade;
}

export async function atualizarUniversidade(
  id: string,
  data: UniversidadeInput,
) {
  const result = await request(`/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const universidade = normalizeUniversidade(result);
  if (!universidade) {
    throw new Error("O MockAPI retornou uma universidade inválida ao atualizar.");
  }
  return universidade;
}

export function excluirUniversidade(id: string) {
  return request(`/${encodeURIComponent(id)}`, { method: "DELETE" });
}
