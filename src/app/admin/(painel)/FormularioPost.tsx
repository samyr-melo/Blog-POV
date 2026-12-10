"use client";
import { useActionState, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { salvarPost } from "@/app/admin/actions";
import { CATEGORIAS } from "@/lib/site";
import type { EstadoFormulario } from "@/lib/validacao";

type Props = { post?: { id: number; titulo: string; slug: string; resumo: string; conteudo: string; categoria: string; capaUrl: string | null; status: "rascunho" | "publicado" } };

export function FormularioPost({ post }: Props) {
  const [estado, action, pendente] = useActionState(salvarPost, {});
  const [conteudo, setConteudo] = useState(estado.valores?.conteudo ?? post?.conteudo ?? "");
  const [aba, setAba] = useState<"escrever" | "previsualizar">("escrever");
  const [capaUrl, setCapaUrl] = useState(estado.valores?.capaUrl ?? post?.capaUrl ?? "");
  const [arquivoCapa, setArquivoCapa] = useState<File | null>(null);
  const [enviandoCapa, setEnviandoCapa] = useState(false);
  const [mensagemUpload, setMensagemUpload] = useState("");
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const arquivoCapaRef = useRef<HTMLInputElement>(null);
  const v = estado.valores;
  const erro = (campo: string) => estado.erros?.[campo as keyof EstadoFormulario["erros"]];
  const chave = JSON.stringify(v ?? {});

  function aplicarFormato(formato: "negrito" | "italico" | "codigo" | "link" | "imagem" | "titulo" | "subtitulo" | "citacao" | "lista" | "listaNumerada" | "separador") {
    const editor = editorRef.current;
    const inicio = editor?.selectionStart ?? conteudo.length;
    const fim = editor?.selectionEnd ?? conteudo.length;
    const selecionado = conteudo.slice(inicio, fim);
    let inicioSubstituicao = inicio;
    let fimSubstituicao = fim;
    let insercao = "";
    let selecaoInicio = inicio;
    let selecaoFim = inicio;

    if (formato === "titulo" || formato === "subtitulo" || formato === "citacao" || formato === "lista" || formato === "listaNumerada") {
      inicioSubstituicao = conteudo.lastIndexOf("\n", Math.max(0, inicio - 1)) + 1;
      const proximaQuebra = conteudo.indexOf("\n", fim);
      fimSubstituicao = proximaQuebra === -1 ? conteudo.length : proximaQuebra;
      const bloco = conteudo.slice(inicioSubstituicao, fimSubstituicao);
      const linhas = (bloco || "Texto").split("\n");
      const prefixo = formato === "titulo" ? "## " :
        formato === "subtitulo" ? "### " :
        formato === "citacao" ? "> " :
        formato === "lista" ? "- " : "";
      insercao = formato === "listaNumerada"
        ? linhas.map((linha, indice) => `${indice + 1}. ${linha}`).join("\n")
        : linhas.map((linha) => `${prefixo}${linha}`).join("\n");
      selecaoInicio = inicioSubstituicao;
      selecaoFim = inicioSubstituicao + insercao.length;
    } else if (formato === "separador") {
      insercao = "\n\n---\n\n";
      selecaoInicio = selecaoFim = inicio + insercao.length;
    } else if (formato === "link" || formato === "imagem") {
      const texto = selecionado || (formato === "imagem" ? "descrição da imagem" : "texto do link");
      const prefixo = formato === "imagem" ? "![" : "[";
      insercao = `${prefixo}${texto}](https://)`;
      selecaoInicio = inicio + prefixo.length + texto.length + 2;
      selecaoFim = selecaoInicio + "https://".length;
    } else {
      const delimitador = formato === "negrito" ? "**" : formato === "italico" ? "_" : "`";
      const texto = selecionado || (formato === "negrito" ? "texto em negrito" : formato === "italico" ? "texto em itálico" : "código");
      insercao = `${delimitador}${texto}${delimitador}`;
      selecaoInicio = inicio + delimitador.length;
      selecaoFim = selecaoInicio + texto.length;
    }

    const novoConteudo = conteudo.slice(0, inicioSubstituicao) + insercao + conteudo.slice(fimSubstituicao);
    setConteudo(novoConteudo);
    requestAnimationFrame(() => {
      const campo = editorRef.current;
      campo?.focus();
      campo?.setSelectionRange(selecaoInicio, selecaoFim);
    });
  }

  async function enviarCapa() {
    if (!arquivoCapa) {
      setMensagemUpload("Escolha uma imagem antes de enviar.");
      return;
    }

    const extensao = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    }[arquivoCapa.type];
    if (!extensao) {
      setMensagemUpload("Use uma imagem JPEG, PNG ou WebP.");
      return;
    }
    if (arquivoCapa.size > 5 * 1024 * 1024) {
      setMensagemUpload("A imagem deve ter no máximo 5 MB.");
      return;
    }

    setEnviandoCapa(true);
    setMensagemUpload("");
    try {
      const resultado = await upload(`capas/${crypto.randomUUID()}.${extensao}`, arquivoCapa, {
        access: "public",
        handleUploadUrl: "/api/capas/upload",
      });
      setCapaUrl(resultado.url);
      setArquivoCapa(null);
      if (arquivoCapaRef.current) arquivoCapaRef.current.value = "";
      setMensagemUpload("Imagem enviada. Salve o post para aplicar a capa.");
    } catch (erroUpload) {
      setMensagemUpload(erroUpload instanceof Error ? erroUpload.message : "Não foi possível enviar a imagem.");
    } finally {
      setEnviandoCapa(false);
    }
  }

  return (
    <form key={chave} className="painel-cartao painel-form" action={action}>
      {post && <input type="hidden" name="id" defaultValue={post.id} />}
      {estado.mensagem && <div className="alerta erro" role="alert">{estado.mensagem}</div>}
      <div className="campo"><label htmlFor="titulo">Título</label><input id="titulo" name="titulo" defaultValue={v?.titulo ?? post?.titulo ?? ""} required maxLength={200} aria-invalid={Boolean(erro("titulo"))} />{erro("titulo") && <small className="erro-campo">{erro("titulo")}</small>}</div>
      <div className="campos-lado">
        <div className="campo"><label htmlFor="slug">Slug</label><input id="slug" name="slug" defaultValue={v?.slug ?? post?.slug ?? ""} maxLength={120} pattern="[a-z0-9-]*" aria-invalid={Boolean(erro("slug"))} />{erro("slug") && <small className="erro-campo">{erro("slug")}</small>}</div>
        <div className="campo"><label htmlFor="categoria">Categoria</label><select id="categoria" name="categoria" defaultValue={v?.categoria ?? post?.categoria ?? "sociedade"}>{CATEGORIAS.map((categoria) => <option key={categoria.slug} value={categoria.slug}>{categoria.nome}</option>)}</select>{erro("categoria") && <small className="erro-campo">{erro("categoria")}</small>}</div>
      </div>
      <div className="campo"><label htmlFor="resumo">Resumo</label><textarea id="resumo" name="resumo" rows={2} defaultValue={v?.resumo ?? post?.resumo ?? ""} maxLength={400} aria-invalid={Boolean(erro("resumo"))} />{erro("resumo") && <small className="erro-campo">{erro("resumo")}</small>}</div>
      <div className="campo">
        <label htmlFor="capaUrl">Imagem de capa</label>
        <input id="capaUrl" name="capaUrl" type="url" value={capaUrl} onChange={(evento) => setCapaUrl(evento.target.value)} placeholder="Ou cole uma URL direta HTTPS" maxLength={500} aria-invalid={Boolean(erro("capaUrl"))} />
        <div className="upload-capa">
          <input ref={arquivoCapaRef} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Escolher imagem para a capa" onChange={(evento) => setArquivoCapa(evento.target.files?.[0] ?? null)} />
          <button className="botao fantasma pequeno" type="button" onClick={enviarCapa} disabled={enviandoCapa || !arquivoCapa}>{enviandoCapa ? "Enviando imagem…" : "Enviar imagem"}</button>
        </div>
        {mensagemUpload && <small className={mensagemUpload.startsWith("Imagem enviada") ? "upload-sucesso" : "erro-campo"} role={mensagemUpload.startsWith("Imagem enviada") ? "status" : "alert"}>{mensagemUpload}</small>}
        {capaUrl && <img className="previa-capa" src={capaUrl} alt="Prévia da imagem de capa" referrerPolicy="no-referrer" />}
        {erro("capaUrl") && <small className="erro-campo">{erro("capaUrl")}</small>}
      </div>
      <div className="campo">
        <label>Conteúdo</label>
        <div className="abas" role="tablist"><button type="button" role="tab" aria-selected={aba === "escrever"} className={aba === "escrever" ? "ativo" : ""} onClick={() => setAba("escrever")}>Escrever</button><button type="button" role="tab" aria-selected={aba === "previsualizar"} className={aba === "previsualizar" ? "ativo" : ""} onClick={() => setAba("previsualizar")}>Pré-visualizar</button></div>
        {aba === "escrever" ? <>
          <div className="editor-ferramentas" role="toolbar" aria-label="Formatação do texto">
            <button type="button" aria-label="Negrito" title="Negrito" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("negrito")}><strong>B</strong></button>
            <button type="button" aria-label="Itálico" title="Itálico" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("italico")}><em>I</em></button>
            <button type="button" aria-label="Código em linha" title="Código em linha" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("codigo")}>{"</>"}</button>
            <span className="editor-separador" aria-hidden="true" />
            <button type="button" aria-label="Título" title="Título" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("titulo")}>H2</button>
            <button type="button" aria-label="Subtítulo" title="Subtítulo" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("subtitulo")}>H3</button>
            <button type="button" aria-label="Citação" title="Citação" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("citacao")}>❝</button>
            <span className="editor-separador" aria-hidden="true" />
            <button type="button" aria-label="Lista com marcadores" title="Lista com marcadores" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("lista")}>• Lista</button>
            <button type="button" aria-label="Lista numerada" title="Lista numerada" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("listaNumerada")}>1. Lista</button>
            <button type="button" aria-label="Inserir link" title="Inserir link" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("link")}>Link</button>
            <button type="button" aria-label="Inserir imagem" title="Inserir imagem" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("imagem")}>Imagem</button>
            <button type="button" aria-label="Linha divisória" title="Linha divisória" onMouseDown={(evento) => evento.preventDefault()} onClick={() => aplicarFormato("separador")}>―</button>
          </div>
          <textarea ref={editorRef} className="editor-markdown" id="conteudo" name="conteudo" value={conteudo} onChange={(evento) => setConteudo(evento.target.value)} maxLength={100000} aria-invalid={Boolean(erro("conteudo"))} />
          <small className="dica-markdown">Selecione um trecho ou posicione o cursor e use os controles de formatação. Links e imagens aceitam endereços HTTPS.</small>
        </> :
          <div className="previsualizacao prosa"><ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml>{conteudo}</ReactMarkdown></div>}
        {erro("conteudo") && <small className="erro-campo">{erro("conteudo")}</small>}
      </div>
      <div className="formulario-rodape"><fieldset><legend>Status</legend><label><input type="radio" name="status" value="rascunho" defaultChecked={(v?.status ?? post?.status ?? "rascunho") === "rascunho"} /> Rascunho</label><label><input type="radio" name="status" value="publicado" defaultChecked={(v?.status ?? post?.status) === "publicado"} /> Publicado</label></fieldset><button className="botao primario" type="submit" disabled={pendente}>{pendente ? "Salvando…" : "Salvar"}</button></div>
    </form>
  );
}
