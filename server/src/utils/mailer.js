import nodemailer from 'nodemailer';
let transport;
function getTransport(){
  if(!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) throw new Error('Email delivery is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS in server/.env.');
  if(!transport) transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:String(process.env.SMTP_SECURE)==='true',auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});
  return transport;
}
export async function sendMail({to,subject,text,html}){return getTransport().sendMail({from:process.env.MAIL_FROM||process.env.SMTP_USER,to,subject,text,html});}
