import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';

export const runtime='nodejs';

const escapeHtml=(value:unknown)=>String(value??'').replace(/[&<>"']/g,(char)=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[char] as string));

export async function POST(request:NextRequest){
  const origin=request.headers.get('origin');
  if(!origin)return NextResponse.json({error:'Forbidden'},{status:403});

  let originHost='';
  try{originHost=new URL(origin).host.toLowerCase();}
  catch{return NextResponse.json({error:'Forbidden'},{status:403});}

  const allowedOrigin=
    originHost==='beautybypnd.com'||
    originHost==='www.beautybypnd.com'||
    originHost==='localhost:3000'||
    (originHost.endsWith('.vercel.app')&&originHost.includes('beauty-bypndd'));

  if(!allowedOrigin)return NextResponse.json({error:'Forbidden'},{status:403});

  const apiKey=process.env.RESEND_API_KEY;
  const recipient=process.env.ORDER_NOTIFICATION_EMAIL;
  const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseSecret=process.env.SUPABASE_SECRET_KEY;

  if(!apiKey||!recipient||!supabaseUrl||!supabaseSecret){
    return NextResponse.json({error:'Email service is not configured'},{status:503});
  }

  const contentLength=Number(request.headers.get('content-length')||0);
  if(contentLength>2000)return NextResponse.json({error:'Payload too large'},{status:413});

  let body:any;
  try{body=await request.json();}
  catch{return NextResponse.json({error:'Invalid JSON'},{status:400});}

  const rawAccessCode=typeof body?.access_code==='string'?body.access_code:body?.order?.access_code;\n  const accessCode=typeof rawAccessCode==='string'?rawAccessCode.trim():'';
  if(!/^[A-Fa-f0-9]{24}$/.test(accessCode)){
    return NextResponse.json({error:'Invalid order reference'},{status:400});
  }

  // Never trust customer/order fields supplied by the browser.
  // Resolve the access code against the stored hash using the server-only secret key.
  const supabase=createClient(supabaseUrl,supabaseSecret,{
    auth:{persistSession:false,autoRefreshToken:false}
  });
  const {data:order,error:lookupError}=await supabase.rpc(
    'get_order_email_notification',
    {p_access_code:accessCode}
  );

  if(lookupError){
    console.error('[BeautyByPND] Order lookup failed:',lookupError.message);
    return NextResponse.json({error:'Order could not be verified'},{status:503});
  }
  if(!order){
    return NextResponse.json({error:'Order not found'},{status:404});
  }

  if(
    typeof order.name!=='string'||!order.name.trim()||
    typeof order.phone!=='string'||!order.phone.trim()||
    typeof order.address!=='string'||
    typeof order.city!=='string'||
    !Array.isArray(order.items)||order.items.length<1||
    !Number.isFinite(Number(order.total))
  ){
    console.error('[BeautyByPND] Stored order has an invalid email payload');
    return NextResponse.json({error:'Invalid stored order'},{status:500});
  }

  const items=order.items.map((item:any)=>({
    name:String(item?.name||'Article').slice(0,200),
    variant:String(item?.variant||'').slice(0,120),
    qty:Number.isInteger(Number(item?.qty))&&Number(item.qty)>0&&Number(item.qty)<=99?Number(item.qty):1,
    price:Number.isFinite(Number(item?.price))&&Number(item.price)>=0?Number(item.price):0,
    preorder:Boolean(item?.preorder)
  }));

  const currency='DH';
  const orderNumber=String(order.number||'Nouvelle commande').slice(0,100);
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
