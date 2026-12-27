
const SERVICES = {
  f1: { name: "Molde F1", price: 3500 },
  manutencao: { name: "Manutenção", price: 2500 },
  tips: { name: "Gel na tips", price: 5000 },
  postica: { name: "Postiça realista", price: 1500 },
  russo: { name: "Molde russo", price: 3750 },
  banho: { name: "Banho de gel", price: 3000 },
  gel: { name: "Esmaltação em gel", price: 3000 },
  pe: { name: "Esmaltação tradicional — pé", price: 2000 },
  mao: { name: "Esmaltação tradicional — mão", price: 1750 }
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  try {
    const b = req.body?.booking;

    if (!b || !b.nome || !b.telefone || !b.data || !b.horario || !b.servico) {
      return res.status(400).json({ error: "Preencha todos os dados." });
    }

    const service = Object.values(SERVICES).find(
      s => s.name === b.servico
    );

    if (!service) {
      return res.status(400).json({ error: "Serviço inválido." });
    }

    const handle = process.env.INFINITEPAY_HANDLE;
    const apiKey = process.env.INFINITEPAY_API_KEY;
    const site = process.env.SITE_URL;

    if (!handle || !apiKey || !site) {
      return res.status(500).json({
        error: "Configuração de pagamento incompleta."
      });
    }

    const order = "RHAY-" + Date.now() + "-" +
      Math.random().toString(36).slice(2, 8);

    const booking = {
      nome: String(b.nome).slice(0, 100),
      telefone: String(b.telefone).slice(0, 30),
      servico: service.name,
      valor: service.price / 100 * 2,
      sinal: service.price / 100,
      data: String(b.data).slice(0, 20),
      horario: String(b.horario).slice(0, 20),
      observacao: String(b.observacao || "").slice(0, 500)
    };

    const response = await fetch(
      "https://api.checkout.infinitepay.io/links",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Api-Key": apiKey
        },
        body: JSON.stringify({
          handle,
          order_nsu: order,
          redirect_url: site.replace(/\/$/, "") +
            "/pagamento-concluido.html",
          items: [{
            quantity: 1,
            price: service.price,
            description: "Sinal de 50% - " + service.name
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.url) {
      return res.status(502).json({
        error: "A InfinitePay não conseguiu gerar o checkout."
      });
    }

    // Não devolver dados sensíveis ou confiar no preço enviado pelo navegador.
    return res.status(200).json({
      url: data.url,
      order_nsu: order
    });

  } catch (error) {
    return res.status(500).json({
      error: "Erro ao criar pagamento."
    });
  }
}
