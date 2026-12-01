const steps = [
  { title: "Entender o fluxo", text: "Conversamos sobre a operação, as pessoas envolvidas e o problema que precisa ser resolvido." },
  { title: "Delimitar o piloto", text: "Definimos uma primeira entrega, as integrações necessárias e os critérios para avaliar o resultado." },
  { title: "Validar a entrega", text: "Revisamos o que foi construído com a equipe e combinamos os próximos passos a partir do uso." },
];

export function HowWeStartSection() {
  return (
    <section className="px-4 md:px-6 py-16 md:py-20 bg-[#f8fafb] border-b border-[#00708C]/10" aria-labelledby="how-we-start">
      <div className="max-w-7xl mx-auto">
        <h2 id="how-we-start" className="font-(family-name:--font-plus-jakarta) font-semibold text-[#012C40] text-3xl md:text-4xl mb-4">Como começamos</h2>
        <p className="text-[rgba(1,44,64,0.75)] max-w-2xl mb-10">Você não precisa chegar com a solução pronta. Podemos começar por um fluxo e definir o escopo juntos.</p>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span aria-hidden="true" className="block text-[#00708C] text-sm font-semibold mb-3">0{index + 1}</span>
              <h3 className="text-xl text-[#012C40] font-semibold mb-3">{step.title}</h3>
              <p className="text-[rgba(1,44,64,0.75)] leading-relaxed">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
