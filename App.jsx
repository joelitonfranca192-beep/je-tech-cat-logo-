import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Search, ShoppingBag, Wrench, Plus, Pencil, Trash2, LogIn, LogOut, X, Upload, Package, MessageCircle } from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const WHATSAPP = '5594984230450';
const money = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function App() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState({ name:'', description:'', price:'', category:'Capinhas e películas', image_url:'', active:true });

  async function loadProducts() {
    if (!supabase) return;
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending:false });
    if (error) setNotice(error.message); else setProducts(data || []);
  }
  async function checkAdmin(user) {
    if (!supabase || !user) { setIsAdmin(false); return; }
    const { data } = await supabase.from('profiles').select('is_admin').eq('id', user.id).maybeSingle();
    setIsAdmin(Boolean(data?.is_admin));
  }
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => { setSession(data.session); checkAdmin(data.session?.user); });
    const { data:{subscription} } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s); checkAdmin(s?.user);
    });
    loadProducts();
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => { if (supabase) loadProducts(); }, [isAdmin]);

  const categories = ['Todos','Capinhas e películas','Carregadores e cabos','Fones de ouvido','Acessórios','Assistência técnica'];
  const visible = useMemo(() => products.filter(p =>
    (isAdmin || p.active) &&
    (category === 'Todos' || p.category === category) &&
    (p.name + ' ' + (p.description || '')).toLowerCase().includes(search.toLowerCase())
  ), [products, category, search, isAdmin]);

  function order(p) {
    const msg = `Olá! Tenho interesse neste produto da JE TECH:\n${p.name}\nPreço: ${money(p.price)}\nGostaria de mais informações.`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  }
  async function signIn(e) {
    e.preventDefault(); if (!supabase) return;
    setBusy(true); const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false); if (error) setNotice('Não foi possível entrar: ' + error.message); else { setLoginOpen(false); setPassword(''); }
  }
  async function signOut() { await supabase.auth.signOut(); setIsAdmin(false); }
  function openNew() { setEditing(null); setDraft({name:'',description:'',price:'',category:'Capinhas e películas',image_url:'',active:true}); setFormOpen(true); }
  function openEdit(p) { setEditing(p); setDraft({...p, price:String(p.price)}); setFormOpen(true); }
  async function saveProduct(e) {
    e.preventDefault(); if (!supabase || !isAdmin) return;
    setBusy(true);
    const payload = {...draft, price:Number(draft.price), updated_at:new Date().toISOString()};
    const result = editing
      ? await supabase.from('products').update(payload).eq('id', editing.id)
      : await supabase.from('products').insert(payload);
    setBusy(false);
    if (result.error) setNotice(result.error.message);
    else { setFormOpen(false); setNotice('Produto salvo com sucesso.'); loadProducts(); }
  }
  async function removeProduct(p) {
    if (!confirm(`Excluir "${p.name}"?`)) return;
    const {error} = await supabase.from('products').delete().eq('id',p.id);
    if (error) setNotice(error.message); else loadProducts();
  }
  async function uploadImage(file) {
    if (!file || !supabase || !isAdmin) return;
    const ext = file.name.split('.').pop();
    const path = `${crypto.randomUUID()}.${ext}`;
    setBusy(true);
    const {error} = await supabase.storage.from('product-images').upload(path,file,{upsert:false});
    if (!error) {
      const {data} = supabase.storage.from('product-images').getPublicUrl(path);
      setDraft(d => ({...d,image_url:data.publicUrl}));
    }
    setBusy(false); if (error) setNotice('Erro no envio da imagem: '+error.message);
  }

  return <div className="app">
    <header className="topbar">
      <div className="brand"><img src="/logo.jpg" alt="JE TECH" /><div><b>JE TECH</b><span>ASSISTÊNCIA TÉCNICA E ACESSÓRIOS</span></div></div>
      <div className="top-actions">
        {isAdmin ? <><button className="outline" onClick={openNew}><Plus size={17}/> Novo produto</button><button className="iconbtn" title="Sair" onClick={signOut}><LogOut/></button></> : <button className="iconbtn" title="Área administrativa" onClick={()=>setLoginOpen(true)}><LogIn/></button>}
      </div>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">TECNOLOGIA • QUALIDADE • CONFIANÇA</span><h1>Encontre o que você<br/><em>precisa para seu celular.</em></h1><p>Acessórios e soluções em assistência técnica. Escolha seu produto e fale com a nossa equipe.</p><a className="whats-hero" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer"><MessageCircle size={18}/> Fale com a JE TECH</a></div>
        <div className="hero-mark"><div className="glow"></div><ShoppingBag size={86}/><span>SEU MUNDO<br/>CONECTADO</span></div>
      </section>
      <section className="catalog">
        <div className="section-head"><div><span className="eyebrow">NOSSO CATÁLOGO</span><h2>Produtos e serviços</h2></div><div className="search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar produto..."/></div></div>
        <div className="filters">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
        {!supabase && <div className="notice">Configuração pendente: conecte o projeto Supabase usando as variáveis de ambiente para ativar o catálogo.</div>}
        {notice && <div className="notice" onClick={()=>setNotice('')}>{notice} <X size={15}/></div>}
        <div className="products">
          {visible.map(p=><article className="product" key={p.id}>
            <div className="product-image">{p.image_url?<img src={p.image_url} alt={p.name}/>:<div className="placeholder"><Package size={42}/><span>JE TECH</span></div>}{!p.active&&isAdmin&&<b className="unavailable">INATIVO</b>}</div>
            <div className="product-info"><small>{p.category}</small><h3>{p.name}</h3><p>{p.description}</p><div className="product-bottom"><strong>{money(p.price)}</strong><button onClick={()=>order(p)}><MessageCircle size={16}/> Pedir</button></div>
              {isAdmin&&<div className="admin-row"><button onClick={()=>openEdit(p)}><Pencil size={14}/> Editar</button><button onClick={()=>removeProduct(p)}><Trash2 size={14}/> Excluir</button></div>}
            </div>
          </article>)}
        </div>
        {visible.length===0&&<div className="empty"><Package size={34}/><b>Nenhum produto encontrado</b><span>Experimente outra busca ou categoria.</span></div>}
      </section>
      <section className="service-strip"><div><Wrench/><b>Também fazemos assistência técnica</b><span>Consulte nossos serviços e solicite um orçamento.</span></div><a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Olá! Gostaria de informações sobre assistência técnica.')}`} target="_blank" rel="noreferrer">Solicitar orçamento <MessageCircle size={16}/></a></section>
    </main>
    <footer><b>JE TECH</b><span>Assistência Técnica e Acessórios</span><small>© {new Date().getFullYear()} JE TECH. Todos os direitos reservados.</small></footer>

    {loginOpen&&<div className="overlay" onClick={()=>setLoginOpen(false)}><form className="modal" onSubmit={signIn} onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setLoginOpen(false)}><X/></button><span className="eyebrow">ACESSO RESTRITO</span><h2>Painel administrativo</h2><label>E-mail<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Senha<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary" disabled={busy}>{busy?'Entrando...':'Entrar'}</button></form></div>}
    {formOpen&&<div className="overlay" onClick={()=>setFormOpen(false)}><form className="modal wide" onSubmit={saveProduct} onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setFormOpen(false)}><X/></button><span className="eyebrow">GERENCIAR CATÁLOGO</span><h2>{editing?'Editar produto':'Cadastrar produto'}</h2><label>Nome do produto<input required value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label><label>Descrição<textarea value={draft.description||''} onChange={e=>setDraft({...draft,description:e.target.value})}/></label><div className="two"><label>Preço (R$)<input required type="number" min="0" step="0.01" value={draft.price} onChange={e=>setDraft({...draft,price:e.target.value})}/></label><label>Categoria<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label></div><label>Foto do produto<input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files?.[0])}/></label>{draft.image_url&&<img className="preview" src={draft.image_url} alt="Prévia"/>}<label className="check"><input type="checkbox" checked={draft.active} onChange={e=>setDraft({...draft,active:e.target.checked})}/> Produto disponível no catálogo</label><button className="primary" disabled={busy}>{busy?'Salvando...':'Salvar produto'}</button></form></div>}
  </div>;
}