import {NextRequest,NextResponse} from 'next/server';

export const runtime='nodejs';

const escapeHtml=(value:unknown)=>{
  return String(value??'').replace(/[&<>"']/g,(char)=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[char] as string));
};

export async function POST(request:NextRequest){
  const origin=request.headers.get('origin');
  if(!origin){
    return NextResponse.json({error:'Forbidden'},{status:403});
  }

  let originHost='';
  try{
    originHost=new URL(origin).host.toLowerCase();
  }catch{
    return NextResponse.json({error:'Forbidden'},{status:403});
  }

  const allowedOrigin=
    originHost==='beautybypnd.com'||
    originHost==='www.beautybypnd.com'||
    originHost==='localhost:3000'||
    (originHost.endsWith('.vercel.app')&&originHost.includes('beauty-bypndd'));

  if(!allowedOrigin){
    return NextResponse.json({error:'Forbidden'},{status:403});
  }

  const apiKey=process.env.RESEND_API_KEY;
  const recipient=process.env.ORDER_NOTIFICATION_EMAIL;
  if(!apiKey||!recipient){
    return NextResponse.json({error:'Email service is not configured'},{status:503});
  }

  const contentLength=Number(request.headers.get('content-length')||0);
  if(contentLength>50000){
    return NextResponse.json({error:'Payload too large'},{status:413});
  }

  let body:any;
  try{
    body=await request.json();
  }catch{
    return NextResponse.json({error:'Invalid JSON'},{status:400});
  }

  const order=body?.order;
  if(
    !order||
    typeof order.name!=='string'||!order.name.trim()||order.name.length>160||
    typeof order.phone!=='string'||!order.phone.trim()||order.phone.length>40||
    typeof order.address!=='string'||order.address.length>500||
    typeof order.city!=='string'||order.city.length>120||
    !Array.isArray(order.items)||order.items.length<1||order.items.length>100||
    !Number.isFinite(Number(order.total))||Number(order.total)<0||Number(order.total)>10000000
  ){
    return NextResponse.json({error:'Invalid order data'},{status:400});
  }

  const items=order.items.map((item:any)=>{
    const qty=Number(item?.qty);
    const price=Number(item?.price);
    return {
      name:String(item?.name||'Article').slice(0,200),
      variant:String(item?.variant||'').slice(0,120),
      qty:Number.isInteger(qty)&&qty>0&&qty<=99?qty:1,
      price:Number.isFinite(price)&&price>=0&&price<=10000000?price:0,
      preorder:Boolean(item?.preorder)
    };
  });

  const currency='DH';
  const orderNumber=String(order.order_number||order.id||'Nouvelle commande').slice(0,100);
  const itemRows=items.map((item:any)=>`
    <tr>
      <td style="padding:10px;border-bottom:1px solid #eee">
        ${escapeHtml(item.name)}
        ${item.variant?`<br><small style="color:#777">${escapeHtml(item.variant)}</small>`:''}
        ${item.preorder?'<br><small style="color:#7b4663">Précommande</small>':''}
      </td>
      <td style="padding:10px;border-bottom:1px solid #eee;text-align:center">${item.qty}</td>
      <td style="padding:10px;border-bottom:1px solid #eee;text-align:right">${(item.price*item.qty).toFixed(2)} ${currency}</td>
    </tr>
  `).join('');

  const html=`
    <div style="font-family:Arial,sans-serif;color:#29212a;max-width:680px;margin:auto">
      <h1 style="color:#6b3c5a">Nouvelle commande BeautyByPND</h1>
      <p>Une nouvelle commande vient d'être enregistrée sur la boutique.</p>
      <p><strong>Référence :</strong> ${escapeHtml(orderNumber)}</p>
      <h2 style="color:#6b3c5a">Client</h2>
      <p><strong>Nom :</strong> ${escapeHtml(order.name)}<br>
      <strong>Téléphone :</strong> ${escapeHtml(order.phone)}<br>
      <strong>Adresse :</strong> ${escapeHtml(order.address)}, ${escapeHtml(order.city)}</p>
      <h2 style="color:#6b3c5a">Articles</h2>
      <table style="width:100%;border-collapse:collapse">
        <thead><tr><th style="text-align:left;padding:10px">Article</th><th>Qté</th><th style="text-align:right">Montant</th></tr></thead>
        <tbody>${itemRows}</tbody>
      </table>
      <p><strong>Sous-total :</strong> ${Number(order.subtotal||0).toFixed(2)} ${currency}<br>
      <strong>Réduction :</strong> ${Number(order.discount||0).toFixed(2)} ${currency}<br>
      <strong>Livraison :</strong> ${Number(order.delivery_fee||0).toFixed(2)} ${currency}</p>
      <h2 style="color:#6b3c5a">Total à payer : ${Number(order.total).toFixed(2)} ${currency}</h2>
      <p style="color:#777;font-size:12px">Notification interne automatique. Le code secret de suivi du client n'est volontairement pas inclus.</p>
    </div>
  `;

  const response=await fetch('https://api.resend.com/emails',{
    method:'POST',
    headers:{
      'Authorization':`Bearer ${apiKey}`,
      'Content-Type':'application/json'
    },
    body:JSON.stringify({
      from:'BeautyByPND <commandes@beautybypnd.com>',
      to:[recipient],
      subject:`Nouvelle commande BeautyByPND — ${orderNumber}`,
      html
    })
  });

  if(!response.ok){
    const details=await response.text();
    console.error('[BeautyByPND Resend] Email API error:',response.status,details.slice(0,500));
    return NextResponse.json({error:'Email could not be sent'},{status:502});
  }

  return NextResponse.json({success:true});
}
