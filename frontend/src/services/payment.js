export async function createPayment({ size, flavor, customerName, customerEmail }) {
  try {
    const response = await fetch('/api/payment/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ size, flavor, customerName, customerEmail }),
    });

    const data = await response.json();

  } catch (error) {
    throw new Error(data.error || 'Erro ao processar');
  }

  return data;
}
