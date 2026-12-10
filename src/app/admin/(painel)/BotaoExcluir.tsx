"use client";
import { useState } from "react";
import { excluirPost } from "@/app/admin/actions";

export function BotaoExcluir({ id }: { id: number }) {
  const [confirmando, setConfirmando] = useState(false);
  if (!confirmando) return <button className="botao perigo-suave" type="button" onClick={() => setConfirmando(true)}>Excluir</button>;
  return (
    <div className="confirmacao-excluir"><strong>Excluir de vez? Não dá para desfazer.</strong>
      <form action={excluirPost}><input type="hidden" name="id" value={id} /><button className="botao perigo" type="submit">Sim, excluir</button></form>
      <button className="botao fantasma pequeno" type="button" onClick={() => setConfirmando(false)}>Cancelar</button>
    </div>
  );
}
