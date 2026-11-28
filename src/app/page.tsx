"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  University as UniversityIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  atualizarUniversidade,
  criarUniversidade,
  excluirUniversidade,
  listarUniversidades,
  type Universidade,
  type UniversidadeInput,
} from "@/lib/universidades";

const emptyForm: UniversidadeInput = { nome: "", endereço: "" };

export default function Home() {
  const [universidades, setUniversidades] = useState<Universidade[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<UniversidadeInput>(emptyForm);
  const [editing, setEditing] = useState<Universidade | null>(null);
  const [deleting, setDeleting] = useState<Universidade | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadUniversidades = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setUniversidades(await listarUniversidades());
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar as universidades.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listarUniversidades()
      .then((result) => {
        if (active) setUniversidades(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar as universidades.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredUniversidades = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    if (!query) return universidades;
    return universidades.filter(
      ({ nome, endereço }) =>
        nome.toLocaleLowerCase("pt-BR").includes(query) ||
        endereço.toLocaleLowerCase("pt-BR").includes(query),
    );
  }, [search, universidades]);

  function openCreateDialog() {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEditDialog(universidade: Universidade) {
    setEditing(universidade);
    setForm({ nome: universidade.nome, endereço: universidade.endereço });
    setDialogOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = {
      nome: form.nome.trim(),
      endereço: form.endereço.trim(),
    };

    if (!data.nome || !data.endereço) {
      toast.error("Preencha o nome e o endereço.");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const updated = await atualizarUniversidade(editing.id, data);
        setUniversidades((current) =>
          current.map((item) => (item.id === editing.id ? updated : item)),
        );
        toast.success("Universidade atualizada com sucesso.");
      } else {
        const created = await criarUniversidade(data);
        setUniversidades((current) => [created, ...current]);
        toast.success("Universidade cadastrada com sucesso.");
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Não foi possível salvar.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeletingId(deleting.id);
    try {
      await excluirUniversidade(deleting.id);
      setUniversidades((current) =>
        current.filter((item) => item.id !== deleting.id),
      );
      toast.success("Universidade excluída com sucesso.");
      setDeleting(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Não foi possível excluir.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa]">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Início">
            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
              <UniversityIcon className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                UniGestão
              </span>
              <span className="block text-xs text-slate-500">
                Painel administrativo
              </span>
            </span>
          </Link>
          <Badge
            variant="outline"
            className="gap-1.5 border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700"
          >
            <span className="size-1.5 rounded-full bg-emerald-500" />
            API MockAPI
          </Badge>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-medium text-indigo-600">
              Administração
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Universidades
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
              Gerencie as instituições cadastradas e mantenha seus dados
              atualizados.
            </p>
          </div>
          <Button
            onClick={openCreateDialog}
            className="h-11 gap-2 rounded-lg bg-indigo-600 px-4 text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="size-4" aria-hidden="true" />
            Nova universidade
          </Button>
        </div>

        <Card className="overflow-hidden rounded-xl border-slate-200 bg-white py-0 shadow-sm shadow-slate-200/40">
          <CardHeader className="gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Building2 className="size-5" aria-hidden="true" />
              </span>
              <div>
                <CardTitle className="text-base font-semibold text-slate-900">
                  Instituições cadastradas
                </CardTitle>
                <CardDescription className="mt-1 text-sm text-slate-500">
                  {universidades.length}{" "}
                  {universidades.length === 1
                    ? "universidade registrada"
                    : "universidades registradas"}
                </CardDescription>
              </div>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por nome ou endereço"
                aria-label="Buscar universidades por nome ou endereço"
                className="h-10 rounded-lg border-slate-200 pl-9 text-sm shadow-none placeholder:text-slate-400 focus-visible:border-indigo-400 focus-visible:ring-indigo-100"
              />
            </div>
          </CardHeader>

          {loadError ? (
            <CardContent className="px-5 py-10 sm:px-6">
              <Alert variant="destructive" className="mx-auto max-w-2xl">
                <AlertTitle>Não foi possível carregar os dados</AlertTitle>
                <AlertDescription className="mt-1 break-words">
                  {loadError}
                </AlertDescription>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void loadUniversidades()}
                  className="mt-4"
                >
                  Tentar novamente
                </Button>
              </Alert>
            </CardContent>
          ) : loading ? (
            <div className="space-y-3 p-5 sm:p-6" aria-label="Carregando">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : filteredUniversidades.length === 0 ? (
            <CardContent className="flex flex-col items-center px-6 py-16 text-center">
              <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                {search ? (
                  <Search className="size-5" aria-hidden="true" />
                ) : (
                  <Building2 className="size-5" aria-hidden="true" />
                )}
              </span>
              <h2 className="text-sm font-semibold text-slate-900">
                {search
                  ? "Nenhum resultado encontrado"
                  : "Nenhuma universidade cadastrada"}
              </h2>
              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
                {search
                  ? "Tente buscar por outro nome ou endereço."
                  : "Comece adicionando a primeira instituição à sua lista."}
              </p>
              {!search && (
                <Button
                  onClick={openCreateDialog}
                  variant="outline"
                  className="mt-5 gap-2"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Cadastrar universidade
                </Button>
              )}
            </CardContent>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                    <TableHead className="h-11 pl-6 text-xs font-semibold tracking-wide text-slate-500">
                      NOME
                    </TableHead>
                    <TableHead className="h-11 text-xs font-semibold tracking-wide text-slate-500">
                      ENDEREÇO
                    </TableHead>
                    <TableHead className="h-11 w-24 pr-6 text-right text-xs font-semibold tracking-wide text-slate-500">
                      AÇÕES
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUniversidades.map((universidade) => (
                    <TableRow
                      key={universidade.id}
                      className="border-slate-100 hover:bg-slate-50/60"
                    >
                      <TableCell className="py-4 pl-6">
                        <div className="flex min-w-48 items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <Building2
                              className="size-4"
                              aria-hidden="true"
                            />
                          </span>
                          <span className="font-medium text-slate-800">
                            {universidade.nome}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-slate-600">
                        <span className="flex min-w-48 items-center gap-2">
                          <MapPin
                            className="size-4 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                          {universidade.endereço}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 pr-6">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(universidade)}
                            aria-label={`Editar ${universidade.nome}`}
                            className="size-9 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleting(universidade)}
                            aria-label={`Excluir ${universidade.nome}`}
                            className="size-9 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
                <span>
                  Exibindo {filteredUniversidades.length} de{" "}
                  {universidades.length} registros
                </span>
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </div>
            </div>
          )}
        </Card>

        <footer className="mt-7 flex flex-col items-start justify-between gap-2 text-xs text-slate-400 sm:flex-row sm:items-center">
          <span>UniGestão · Cadastro de instituições de ensino</span>
          <a
            href="https://mockapi.io/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-indigo-600"
          >
            Dados fornecidos por MockAPI
            <ArrowUpRight className="size-3" aria-hidden="true" />
          </a>
        </footer>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!saving) setDialogOpen(open);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar universidade" : "Nova universidade"}
            </DialogTitle>
            <DialogDescription>
              Informe os dados da instituição abaixo.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome da universidade</Label>
              <Input
                id="nome"
                value={form.nome}
                onChange={(event) =>
                  setForm((current) => ({ ...current, nome: event.target.value }))
                }
                placeholder="Ex.: Universidade Federal"
                maxLength={120}
                required
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endereco">Endereço</Label>
              <Input
                id="endereco"
                value={form.endereço}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    endereço: event.target.value,
                  }))
                }
                placeholder="Rua, número, cidade - UF"
                maxLength={200}
                required
              />
            </div>
            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {saving
                  ? "Salvando..."
                  : editing
                    ? "Salvar alterações"
                    : "Cadastrar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !deletingId) setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir universidade?</AlertDialogTitle>
            <AlertDialogDescription>
              A universidade{" "}
              <span className="font-medium text-slate-700">
                {deleting?.nome}
              </span>{" "}
              será removida permanentemente. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(deletingId)}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              disabled={Boolean(deletingId)}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deletingId ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
