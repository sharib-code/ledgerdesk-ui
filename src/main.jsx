import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
const label = account => '#' + account.id + ' · ' + account.holder

async function api(path, body) {
  const options = {}
  if (body) {
    const token = await api('token')
    options.method = 'POST'
    options.headers = { 'X-CSRF-TOKEN': token }
    if (body instanceof URLSearchParams) options.body = body
    else {
      options.headers['Content-Type'] = 'application/json'
      options.body = JSON.stringify(body)
    }
  }
  const response = await fetch('/api/' + path, options)
  const value = await response.text()
  if (!response.ok) {
    if (response.status === 401) throw new Error(path === 'login' ? 'Check your credentials.' : 'Sign in again.')
    throw new Error(value && !value.startsWith('{') && !value.startsWith('<') ? value : 'Check the entered details.')
  }
  return response.headers.get('content-type')?.includes('application/json') ? JSON.parse(value) : value
}

function App() {
  const [accounts, setAccounts] = useState(null)
  const [entries, setEntries] = useState([])
  const [selected, select] = useState(sessionStorage.getItem('account'))
  const [kind, change] = useState('CREDIT')
  const [message, notify] = useState('')
  const [busy, setBusy] = useState(false)
  const [requestId, renew] = useState(crypto.randomUUID())
  const active = accounts?.find(a => String(a.id) === selected) ?? accounts?.[0]

  async function refresh() {
    const [list, history] = await Promise.all([api('accounts'), api('history')])
    setAccounts(list)
    setEntries(history)
  }

  useEffect(() => {
    refresh().catch(error => {
      if (error.message !== 'Sign in again.') notify('Could not reach the banking service.')
    })
  }, [])

  function choose(id) {
    select(id)
    sessionStorage.setItem('account', id)
    renew(crypto.randomUUID())
    notify('')
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const path = form.name
    const data = new FormData(form)
    setBusy(true)
    notify('')
    let saved = false
    try {
      if (path === 'login') await api(path, new URLSearchParams(data))
      if (path === 'logout') {
        await api(path, {})
        sessionStorage.removeItem('account')
        select(null)
        setAccounts(null)
        setEntries([])
        return
      }
      if (path === 'accounts') await api(path, { holder: data.get('holder') })
      if (path === 'postings') {
        await api(path, { requestId, kind, accountId: active.id,
          recipient: data.get('recipient') || null, amount: data.get('amount') })
      }
      saved = path !== 'login'
      form.reset()
      renew(crypto.randomUUID())
      await refresh()
      if (path === 'accounts') {
        select(null)
        sessionStorage.removeItem('account')
        notify('Account opened.')
      }
      if (path === 'postings') notify('Transaction posted.')
    } catch (error) {
      if (error.message === 'Sign in again.') setAccounts(null)
      notify(saved ? 'Saved. Reload to refresh balances.' : error.message)
    } finally {
      setBusy(false)
    }
  }

  const status = <p role="status">{message}</p>
  return <main>
    <header><strong><b>◩</b> Ledgerdesk</strong><small>Banking simulator</small>
      {accounts && <form name="logout" onSubmit={submit}><button disabled={busy}>Sign out</button></form>}
    </header>
    {!accounts ? <section className="login">
      <small>Operator access</small><h1>Sign in</h1>
      <form name="login" onSubmit={submit}>
        <label>Username<input name="username" required autoComplete="username" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        <button disabled={busy}>Sign in →</button>
      </form>{status}
    </section> : <>
      <h1>Account desk</h1>
      <div className="columns">
        <section>
          <form name="accounts" onSubmit={submit}>
            <label>Account holder<input name="holder" placeholder="Full name" required maxLength="80" /></label>
            <button disabled={busy}>+ Open account</button>
          </form>
          {active && <div className="balance">
            <label>Current account<select disabled={busy} value={active.id} onChange={e => choose(e.target.value)}>
              {accounts.map(a => <option key={a.id} value={a.id}>{label(a)}</option>)}
            </select></label>
            <small>Available balance</small><h2>{money.format(active.balance)}</h2>
          </div>}
        </section>
        <section><h3>New transaction</h3>
          {active ? <form name="postings" onSubmit={submit} key={active.id + kind}
              onChange={() => renew(crypto.randomUUID())}>
            <fieldset disabled={busy}>
              <label>Operation<select value={kind} onChange={e => change(e.target.value)}>
                <option value="CREDIT">Credit</option><option value="DEBIT">Debit</option>
                <option value="TRANSFER" disabled={accounts.length < 2}>Transfer</option>
              </select></label>
              {kind === 'TRANSFER' && <label>To account<select name="recipient" required>
                {accounts.filter(a => a.id !== active.id).map(a => <option key={a.id} value={a.id}>{label(a)}</option>)}
              </select></label>}
              <label>Amount (₹)<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" /></label>
              <button>Post transaction →</button>
            </fieldset>
          </form> : <p>Open an account to get started.</p>}
          {status}
        </section>
      </div>
      <section><h3>Recent activity</h3>
        {!entries.length && <p>No transactions yet.</p>}
        {entries.map(e => <article key={e.requestId}>
          <div>{e.kind} · #{e.accountId}{e.recipient && ' → #' + e.recipient}
            <time>{new Date(e.postedAt).toLocaleString('en-IN')}</time></div>
          <strong>{money.format(e.amount)}</strong>
        </article>)}
      </section>
    </>}
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
