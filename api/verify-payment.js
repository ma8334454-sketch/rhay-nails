export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  try {
    const { order_nsu, transaction_nsu, slug } = req.body || {};

    if (!order_nsu || !transaction_nsu || !slug) {
      return res.status(400).json({ error: "Dados incompletos" });
    }

    const response = await fetch(
      "https://api.checkout.infinitepay.io/payment_check",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Api-Key": process.env.INFINITEPAY_API_KEY
        },
        body: JSON.stringify({
          handle: process.env.INFINITEPAY_HANDLE,
          order_nsu,
          transaction_nsu,
          slug
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({ error: "Erro na InfinitePay" });
    }

    return res.status(200).json({
      paid: data.paid === true
    });

  } catch {
    return res.status(500).json({ error: "Erro interno" });
  }
}
