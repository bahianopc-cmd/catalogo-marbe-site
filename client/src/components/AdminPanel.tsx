import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fileToBase64 } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { ImagePlus, Lock, LogOut, RotateCcw, Trash2 } from "lucide-react";
import { api, type ApiRequest, type ApiResponse } from "../api";
import type { Actions } from "../../../server/src/actions";
import { CATEGORIES } from "../data";

const FIELDS = actionFields<typeof Actions>();
type CatalogData = ApiResponse<typeof api, "getCatalog">;
type CategoryId = ApiRequest<typeof api, "addProduct">["categoryId"];

const TOKEN_KEY = "marbe-admin-token";

function storedToken(): string | null {
  try {
    const raw = sessionStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const exp = Number(raw.split(".")[0]);
    if (!Number.isFinite(exp) || exp < Date.now()) {
      sessionStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return raw;
  } catch {
    return null;
  }
}

type PendingDelete =
  | { kind: "added"; id: number; label: string }
  | { kind: "builtin"; key: string; label: string }
  | null;

const inputCls =
  "w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg px-[14px] py-3 text-[var(--text)] text-base outline-none focus:border-[var(--accent)] placeholder:text-[var(--placeholder)] min-h-[48px]";

export function AdminPanel({
  catalog,
  showToast,
}: {
  catalog: CatalogData | undefined;
  showToast: (msg: string) => void;
}) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => storedToken());
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState<CategoryId>("armarios");
  const [photo, setPhoto] = useState<{ dataBase64: string; mimeType: string } | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [formError, setFormError] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const login = useMutation({
    mutationFn: async () => await api.adminLogin({ password }),
    onSuccess: (res) => {
      if (res.ok) {
        try {
          sessionStorage.setItem(TOKEN_KEY, res.token);
        } catch {
          /* sessão só nesta aba */
        }
        setToken(res.token);
        setPassword("");
        setLoginError("");
      } else {
        setLoginError("Senha incorreta. Tente novamente.");
      }
    },
    onError: () => setLoginError("Não foi possível entrar agora. Tente novamente."),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["catalog"] });

  const addProduct = useMutation({
    mutationFn: async () => {
      if (!token || !photo) throw new Error("Escolha a foto do produto.");
      return await api.addProduct({
        token,
        name: name.trim(),
        categoryId,
        image: photo,
      });
    },
    onSuccess: () => {
      setName("");
      setPhoto(null);
      setPreview("");
      if (fileRef.current) fileRef.current.value = "";
      setFormError("");
      invalidate();
      showToast("Produto adicionado — já aparece em Nossos Produtos.");
    },
    onError: (e) =>
      setFormError(e instanceof Error ? e.message : "Não foi possível adicionar o produto."),
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: number) => {
      if (!token) throw new Error("Sessão expirada.");
      return await api.deleteProduct({ token, id });
    },
    onSuccess: () => {
      setPendingDelete(null);
      setActionError("");
      invalidate();
      showToast("Produto apagado.");
    },
    onError: (e) =>
      setActionError(e instanceof Error ? e.message : "Não foi possível apagar o produto."),
  });

  const hidePhoto = useMutation({
    mutationFn: async (photoKey: string) => {
      if (!token) throw new Error("Sessão expirada.");
      return await api.hideBuiltinPhoto({ token, photoKey });
    },
    onSuccess: () => {
      setPendingDelete(null);
      setActionError("");
      invalidate();
      showToast("Foto removida da página de produtos.");
    },
    onError: (e) =>
      setActionError(e instanceof Error ? e.message : "Não foi possível remover a foto."),
  });

  const restorePhoto = useMutation({
    mutationFn: async (photoKey: string) => {
      if (!token) throw new Error("Sessão expirada.");
      return await api.restoreBuiltinPhoto({ token, photoKey });
    },
    onSuccess: () => {
      setActionError("");
      invalidate();
      showToast("Foto de volta à página de produtos.");
    },
    onError: (e) =>
      setActionError(e instanceof Error ? e.message : "Não foi possível restaurar a foto."),
  });

  async function onPickPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Escolha um arquivo de imagem (foto).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFormError("A foto deve ter até 8 MB.");
      return;
    }
    try {
      const data = await fileToBase64(file);
      setPhoto({ dataBase64: data.dataBase64, mimeType: data.mimeType });
      setPreview(URL.createObjectURL(file));
      setFormError("");
    } catch {
      setFormError("Não foi possível ler essa foto. Tente outra.");
    }
  }

  function submitAdd() {
    if (!name.trim()) {
      setFormError("Dê um nome ao produto — é ele que aparece na mensagem do orçamento.");
      return;
    }
    if (!photo) {
      setFormError("Escolha a foto do produto.");
      return;
    }
    setFormError("");
    addProduct.mutate();
  }

  function logout() {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
    setToken(null);
  }

  if (!token) {
    return (
      <div className="wrap-x">
        <section className="blk" style={{ paddingTop: 64 }}>
          <div className="max-w-[420px] mx-auto bg-[var(--card-bg-strong)] border border-[var(--border)] rounded-[var(--radius)] p-7">
            <span className="text-[var(--accent)] block mb-3">
              <Lock size={28} />
            </span>
            <h2 className="text-2xl font-black uppercase mb-2">Área administrativa</h2>
            <p className="text-[var(--ink2)] font-light leading-[1.6] mb-5">
              Acesso restrito para gerenciar os produtos do site. Digite a senha para entrar.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (password) login.mutate();
              }}
            >
              <label className="block text-sm font-medium mb-2" htmlFor="admin-password">
                Senha
              </label>
              <input
                {...FIELDS.adminLogin.password}
                id="admin-password"
                type="password"
                className={inputCls}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Senha de acesso"
              />
              {loginError && (
                <p className="text-[var(--error-text)] text-sm mt-3" role="alert">
                  {loginError}
                </p>
              )}
              <button type="submit" className="btn-marbe w-full mt-5" disabled={login.isPending}>
                {login.isPending ? "Entrando…" : "Entrar"}
              </button>
            </form>
          </div>
        </section>
      </div>
    );
  }

  const hidden = new Set(catalog?.hiddenPhotoKeys ?? []);
  const added = catalog?.products ?? [];
  const busy =
    deleteProduct.isPending || hidePhoto.isPending || restorePhoto.isPending;

  return (
    <div className="wrap-x">
      <section className="blk" style={{ paddingTop: 56 }}>
        <div className="flex items-center justify-between gap-4 flex-wrap mb-2">
          <h2 className="sec-title" style={{ textAlign: "left", marginBottom: 0 }}>
            Área <span>administrativa</span>
          </h2>
          <button type="button" className="btn-marbe btn-ghost-marbe" onClick={logout}>
            <LogOut size={17} />
            Sair
          </button>
        </div>
        <p className="text-[var(--ink2)] font-light leading-[1.6] max-w-[680px] mb-8">
          Adicione produtos com foto escolhendo a família — eles aparecem na hora na página Nossos Produtos, naquela categoria, com botão de orçamento para o WhatsApp. Também dá para apagar produtos e fotos.
        </p>

        {/* ===== Adicionar produto ===== */}
        <div className="bg-[var(--card-bg-strong)] border border-[var(--border)] rounded-[var(--radius)] p-6 mb-10 max-w-[680px]">
          <h3 className="text-xl font-bold uppercase mb-5">Adicionar produto</h3>
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium mb-2" htmlFor="prod-name">
                Nome do produto
              </label>
              <input
                {...FIELDS.addProduct.name}
                id="prod-name"
                type="text"
                className={inputCls}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Bancada com cuba dupla"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" htmlFor="prod-cat">
                Família do produto
              </label>
              <select
                id="prod-cat"
                className={inputCls}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value as CategoryId)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[var(--option-bg)]">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="block text-sm font-medium mb-2">Foto do produto</span>
              <div className="flex items-center gap-4 flex-wrap">
                <label
                  htmlFor="prod-photo"
                  className="btn-marbe btn-ghost-marbe cursor-pointer"
                >
                  <ImagePlus size={18} />
                  {photo ? "Trocar foto" : "Escolher foto"}
                </label>
                <input
                  ref={fileRef}
                  id="prod-photo"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={onPickPhoto}
                />
                {preview && (
                  <img
                    src={preview}
                    alt="Pré-visualização da foto do produto"
                    className="w-[120px] h-[90px] object-cover rounded-lg border border-[var(--border)]"
                  />
                )}
              </div>
            </div>
            {formError && (
              <p className="text-[var(--error-text)] text-sm" role="alert">
                {formError}
              </p>
            )}
            <button
              type="button"
              className="btn-marbe self-start"
              onClick={submitAdd}
              disabled={addProduct.isPending}
            >
              {addProduct.isPending ? "Adicionando…" : "Adicionar produto"}
            </button>
          </div>
        </div>

        {actionError && (
          <p className="text-[var(--error-text)] text-sm mb-4" role="alert">
            {actionError}
          </p>
        )}

        {/* ===== Produtos por categoria ===== */}
        <h3 className="text-xl font-bold uppercase mb-4">Produtos no site</h3>
        <div className="flex flex-col gap-8 pb-4">
          {CATEGORIES.map((cat) => {
            const catAdded = added.filter((p) => p.categoryId === cat.id);
            const visibleBuiltins = cat.photos.filter((p) => !hidden.has(p.key));
            const hiddenBuiltins = cat.photos.filter((p) => hidden.has(p.key));
            return (
              <div key={cat.id}>
                <h4 className="text-[17px] font-bold uppercase text-[var(--accent)] mb-3">
                  {cat.name}
                </h4>
                <div className="flex flex-col gap-2">
                  {visibleBuiltins.map((p) => (
                    <AdminRow
                      key={p.key}
                      img={p.img}
                      label={p.label}
                      badge="Foto do site"
                      pending={
                        pendingDelete?.kind === "builtin" && pendingDelete.key === p.key
                      }
                      busy={busy}
                      onAskDelete={() =>
                        setPendingDelete({ kind: "builtin", key: p.key, label: p.label })
                      }
                      onConfirm={() => hidePhoto.mutate(p.key)}
                      onCancel={() => setPendingDelete(null)}
                    />
                  ))}
                  {catAdded.map((p) => (
                    <AdminRow
                      key={p.id}
                      img={p.imageUrl}
                      label={p.name}
                      badge="Adicionado"
                      pending={pendingDelete?.kind === "added" && pendingDelete.id === p.id}
                      busy={busy}
                      onAskDelete={() =>
                        setPendingDelete({ kind: "added", id: p.id, label: p.name })
                      }
                      onConfirm={() => deleteProduct.mutate(p.id)}
                      onCancel={() => setPendingDelete(null)}
                    />
                  ))}
                  {hiddenBuiltins.map((p) => (
                    <div
                      key={p.key}
                      className="flex items-center gap-3 bg-[var(--card-bg-soft)] border border-dashed border-[var(--border)] rounded-[10px] px-3 py-2 opacity-70"
                    >
                      <img
                        src={p.img}
                        alt=""
                        className="w-14 h-11 object-cover rounded-md grayscale"
                      />
                      <span className="flex-1 text-[15px]">
                        {p.label}
                        <small className="block text-[var(--dim)] text-xs">
                          Removida da página de produtos
                        </small>
                      </span>
                      <button
                        type="button"
                        className="btn-marbe btn-ghost-marbe !min-h-[40px] !py-2 !px-4 text-[13px]"
                        disabled={busy}
                        onClick={() => restorePhoto.mutate(p.key)}
                      >
                        <RotateCcw size={15} />
                        Restaurar
                      </button>
                    </div>
                  ))}
                  {visibleBuiltins.length === 0 &&
                    catAdded.length === 0 &&
                    hiddenBuiltins.length === 0 && (
                      <p className="text-[var(--dim)] text-sm font-light">
                        Nenhum produto nesta categoria.
                      </p>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function AdminRow({
  img,
  label,
  badge,
  pending,
  busy,
  onAskDelete,
  onConfirm,
  onCancel,
}: {
  img: string;
  label: string;
  badge: string;
  pending: boolean;
  busy: boolean;
  onAskDelete: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex items-center gap-3 bg-[var(--card-bg-strong)] border border-[var(--border)] rounded-[10px] px-3 py-2">
      <img src={img} alt="" className="w-14 h-11 object-cover rounded-md" />
      <span className="flex-1 text-[15px] min-w-0">
        <span className="block truncate">{label}</span>
        <small className="block text-[var(--dim)] text-xs">{badge}</small>
      </span>
      {pending ? (
        <span className="flex items-center gap-2 flex-wrap justify-end">
          <span className="text-sm text-[var(--error-soft)]">Apagar mesmo?</span>
          <button
            type="button"
            className="btn-marbe !min-h-[40px] !py-2 !px-4 text-[13px] !bg-[#c62828] !border-[#c62828] hover:!bg-transparent hover:!text-[var(--error-text)]"
            disabled={busy}
            onClick={onConfirm}
          >
            Confirmar
          </button>
          <button
            type="button"
            className="btn-marbe btn-ghost-marbe !min-h-[40px] !py-2 !px-4 text-[13px]"
            onClick={onCancel}
          >
            Cancelar
          </button>
        </span>
      ) : (
        <button
          type="button"
          className="btn-marbe btn-ghost-marbe !min-h-[40px] !py-2 !px-4 text-[13px]"
          disabled={busy}
          onClick={onAskDelete}
          aria-label={`Apagar ${label}`}
        >
          <Trash2 size={15} />
          Apagar
        </button>
      )}
    </div>
  );
}
