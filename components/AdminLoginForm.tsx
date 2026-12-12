"use client";
import { useActionState, useRef, useState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import Icon from "./Icons";

const initialState: LoginState = {};

export default function AdminLoginForm({ configured, demo }: { configured: boolean; demo?: { email: string; password: string } }) {
  const [state, action, pending] = useActionState(login, initialState);
  const [show, setShow] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);

  function fillDemo() {
    if (!demo || !emailRef.current || !passRef.current) return;
    emailRef.current.value = demo.email;
    passRef.current.value = demo.password;
  }

  return <form action={action} className="al-form">
    <label><span>Email address</span>
      <div className="al-field"><Icon name="mail" size={17} /><input ref={emailRef} name="email" type="email" placeholder="admin@htelectrical.lk" autoComplete="username" required /></div>
    </label>
    <label><span>Password</span>
      <div className="al-field"><Icon name="lock" size={17} /><input ref={passRef} name="password" type={show ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" required />
        <button type="button" className="al-eye" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}><Icon name={show ? "eyeoff" : "eye"} size={18} /></button>
      </div>
    </label>
    <div className="al-row"><label><input type="checkbox" name="remember" />Keep me signed in on this device</label></div>
    {state.error && <p className="al-error" role="alert">{state.error}</p>}
    {!configured && <p className="al-error" role="alert">Administrator credentials have not been configured.</p>}
    <button type="submit" className="al-submit" disabled={pending || !configured}>{pending ? "Signing in..." : "Sign in"}</button>
    {demo && <button type="button" className="al-demo" onClick={fillDemo}><Icon name="key" size={15} />Fill demo credentials</button>}
  </form>;
}
