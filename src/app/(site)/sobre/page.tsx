import { SITE } from "@/lib/site";

export default function Sobre() {
  return (
    <article className="largura pagina-sobre">
      <span className="selo">Sobre o projeto</span>
      <h1>Um espaço para pensar em público.</h1>
      <div className="prosa">
        <p><strong>{SITE.nome}</strong> é um espaço pessoal de {SITE.autor} para compartilhar ideias, opiniões e reflexões sobre tecnologia, sociedade e cotidiano.</p>
        <p>Os textos aqui não pretendem possuir a última palavra. São pontos de vista em movimento, escritos para provocar perguntas melhores e abrir espaço ao diálogo.</p>
        <p>Não há comentários, cadastro ou newsletter por e-mail. Para acompanhar os novos textos, use o <a href="/feed.xml">feed RSS</a>.</p>
      </div>
    </article>
  );
}
