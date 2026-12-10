"use client";
import { useActionState } from "react";
import { entrar } from "./actions";

export function FormularioLogin() {
  const [estado, action, pendente] = useActionState(entrar, {});
  return (
    <form className="painel-form login-form" action={action}>
      <label htmlFor="senha">Senha</label>
      <input id="senha" name="senha" type="password" autoComplete="current-password" required />
      <label htmlFor="codigo">Código do autenticador</label>
      <input id="codigo" name="codigo" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
      {estado.erro && <div className="alerta erro" role="alert">{estado.erro}</div>}
      <button className="botao primario" type="submit" disabled={pendente}>{pendente ? "Verificando…" : "Entrar"}</button>
    </form>
  );
}
