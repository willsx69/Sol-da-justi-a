const nodemailer = require('nodemailer');

// Cria transporter apenas se configurado
let transporter = null;

if (process.env.SMTP_HOST && process.env.SMTP_USER) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Envia email de confirmação para o cliente
 * Se SMTP não estiver configurado, apenas loga no console
 */
async function sendOrderConfirmation(order) {
  const sizeLabel = order.size === 'medium' ? 'Médio' : 'Grande';

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #ff6b35; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="margin: 0;">🍕 Pedido Confirmado!</h1>
      </div>
      <div style="background: #fff; padding: 20px; border: 1px solid #ddd;">
        <p>Olá, <strong>${order.customer_name}</strong>!</p>
        <p>Seu pedido foi recebido e já está sendo preparado com todo carinho.</p>
        <hr style="border: none; border-top: 1px solid #eee;">
        <h2 style="color: #ff6b35;">Detalhes do Pedido #${order.id}</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Produto:</strong></td>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">Pizza Sol da Justiça</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Tamanho:</strong></td>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">${sizeLabel}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Sabor:</strong></td>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">${order.flavor}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Valor:</strong></td>
            <td style="padding: 8px; border-bottom: 1px solid #eee;">R$ ${order.price.toFixed(2)}</td>
          </tr>
          <tr>
            <td style="padding: 8px;"><strong>Status:</strong></td>
            <td style="padding: 8px; color: #28a745; font-weight: bold;">Pago ✅</td>
          </tr>
        </table>
        <hr style="border: none; border-top: 1px solid #eee;">
        <p>Em breve seu pedido sairá para entrega!</p>
        <p style="color: #666;">Atenciosamente,<br><strong>Equipe Sol da Justiça</strong></p>
      </div>
    </div>
  `;

  const mailOptions = {
    from: `"Pizza Sol da Justiça" <${process.env.SMTP_USER || 'noreply@pizzasol.com'}>`,
    to: order.customer_email,
    subject: `✅ Pedido #${order.id} Confirmado - Pizza Sol da Justiça`,
    html: htmlContent,
  };

  if (transporter) {
    try {
      await transporter.sendMail(mailOptions);
      console.log(`📧 Email enviado para ${order.customer_email}`);
    } catch (error) {
      console.error('❌ Erro ao enviar email:', error.message);
    }
  } else {
    // Fallback: apenas loga no console
    console.log('📧 [EMAIL SIMULADO] Para:', order.customer_email);
    console.log('📧 [EMAIL SIMULADO] Assunto:', mailOptions.subject);
  }
}

module.exports = { sendOrderConfirmation };
