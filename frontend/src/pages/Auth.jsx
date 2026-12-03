import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wallet, Eye, EyeOff, ShieldCheck, ChartPie, Target } from 'lucide-react';
import './auth.css';
import { authRequest, saveSession } from '../services/authApi';
export default function Auth({ register = false }) {
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault(); setError(''); setNotice('');
    const data = new FormData(e.currentTarget);
    if (register && data.get('password') !== data.get('password_confirm')) { setError('Passwords do not match.'); return; }
    if (busy) return;
    setBusy(true);
    try {
      const payload = Object.fromEntries(data);
      if (register) {
        await authRequest('register', payload);
        navigate('/login', { replace: true });
        setNotice('Account created. Sign in with your username and password.');
      } else {
        const tokens = await authRequest('login', payload);
        saveSession(tokens);
        navigate('/', { replace: true });
      }
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  function field(name, label, type='text', extra={}) { return <label className="ft-field">{label}<input name={name} type={type} required {...extra}/></label>; }
  return <div className="ft-auth">
    <section className="ft-intro"><Link to="/" className="ft-brand"><Wallet size={30}/> FinTrack</Link><div><span className="ft-kicker">YOUR MONEY. YOUR FUTURE.</span><h1>Make every rupee count.</h1><p>Understand your spending, build better habits and take control of your financial future.</p><div className="ft-benefits"><span><ChartPie/> Understand your finances</span><span><Target/> Reach your savings goals</span><span><ShieldCheck/> Personal account access</span></div></div><small>FinTrack • Smart personal finance manager</small></section>
    <main className="ft-form-area"><div className="ft-form-card"><Link to="/" className="ft-back">← FinTrack home</Link><h2>{register?'Create your account':'Welcome back'}</h2><p>{register?'Start building a healthier financial future.':'Sign in to your personal finance workspace.'}</p><form onSubmit={submit} onChange={()=>{setError('');setNotice('');}}>
      {register && <div className="ft-names">{field('first_name','First name','text',{autoComplete:'given-name',maxLength:150})}{field('last_name','Last name','text',{autoComplete:'family-name',maxLength:150})}</div>}
      {field('username','Username','text',{autoComplete:'username',maxLength:150,placeholder:'Enter username'})}
      {register && field('email','Email address','email',{autoComplete:'email',placeholder:'you@example.com'})}
      <label className="ft-field">Password<div className="ft-password"><input name="password" type={show?'text':'password'} required minLength={register?8:undefined} maxLength={128} autoComplete={register?'new-password':'current-password'} placeholder="Enter password"/><button type="button" onClick={()=>setShow(v=>!v)} aria-label={show?'Hide passwords':'Show passwords'}>{show?<EyeOff size={19}/>:<Eye size={19}/>}</button></div></label>
      {register && field('password_confirm','Confirm password',show?'text':'password',{autoComplete:'new-password',minLength:8,maxLength:128,placeholder:'Repeat password'})}
      {error && <p role="alert" className="ft-error">{error}</p>}{notice && <p role="status" className="ft-notice">{notice}</p>}
      <button className="ft-submit" type="submit" disabled={busy}>{busy?'Please wait…':register?'Create account':'Sign in'}</button>
    </form><p className="ft-switch">{register?'Already have an account?':'New to FinTrack?'} <Link to={register?'/login':'/register'}>{register?'Sign in':'Create an account'}</Link></p><small className="ft-preview">Account access • FinTrack</small></div></main>
  </div>;
}
