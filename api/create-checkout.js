export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  try {
    const { service, order_nsu } = req.body || {};

    const prices = {
      "Molde F1": 3500,
      "Manutenção": 2500,
      "Gel na tips": 5000,
      "Postiça realista": 1500,
      "Molde russo": 3750,
      "Banho de gel": 3000,
      "Esmaltação em gel": 3000,
      "Esmaltação tradicional pé": 2000,
      "Esmaltação tradicional mão": 1750
    };

    if (!prices[service]) {
      return res.status(400).json({ error: "Serviço inválido" });
    }

    const handle = process.env.INFINITEPAY_HANDLE;
    const apiKey = process.env.INFINITEPAY_API_KEY;

    if (!handle || !apiKey) {
      return res.status(500).json({ error: "Configuração de pagamento incompleta" });
    }

    const order = order_nsu || `RHAY${Date.now()}`;

    const response = await fetch("https://api.checkout.infinitepay.io/links", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": apiKey
      },
      body: JSON.stringify({
        handle,
        items: [{
          quantity: 1,
          price: prices[service],
          description: `Sinal de 50% - ${service}`
        }],
        order_nsu: order,
        redirect_url: `${process.env.SITE_URL}/pagamento-concluido.html`
      })
    });

    const data = await response.json();

    if (!response.ok || !data.url) {
      return res.status(502).json({
        error: "Não foi possível gerar o pagamento",
        details: data
      });
    }

    return res.status(200).json({
      url: data.url,
      order_nsu: order
    });

  } catch (error) {
    return res.status(500).json({ error: "Erro interno ao gerar pagamento" });
  }
}
