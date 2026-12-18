import Link from "next/link"

export function Footer() {
  return (
    <footer className="bg-slate-950 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h2 className="text-xl font-bold mb-4">Acordo</h2>
            <p className="text-slate-400">
              Conflitos resolvidos. Relações equilibradas. Uma plataforma para aproximar consumidores e empresas.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Links Rápidos</h2>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                  Início
                </Link>
              </li>
              <li>
                <Link href="/sobre-nos" className="text-slate-400 hover:text-white transition-colors">
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link href="/como-funciona" className="text-slate-400 hover:text-white transition-colors">
                  Como Funciona
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Legal</h2>
            <ul className="space-y-2">
              <li>
                <Link href="/termos" className="text-slate-400 hover:text-white transition-colors">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link href="/privacidade" className="text-slate-400 hover:text-white transition-colors">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="text-slate-400 hover:text-white transition-colors">
                  Política de Cookies
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Contato</h2>
            <ul className="space-y-2">
              <li className="text-slate-400">
                <a href="mailto:conciliabets@gmail.com" className="hover:text-white transition-colors">
                  conciliabets@gmail.com
                </a>
              </li>
              <li>
                <Link href="/operador/login" className="text-slate-400 hover:text-white transition-colors">
                  Login do Operador
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
          © {new Date().getFullYear()} Acordo. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  )
}
