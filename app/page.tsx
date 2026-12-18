import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Users, Clock } from "lucide-react";
import { FallbackImage } from "@/components/fallback-image";
import { FluidBackground } from "@/components/fluid-background";
import { Key } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Login fixo no topo esquerdo */}
      <div className="absolute top-4 right-4 z-50">
        <Link href="/operador/login" target="_blank">
          <Button
            variant="ghost"
            className="text-sm bg-white text-brand-teal border border-brand-teal hover:bg-brand-teal/10"
          >
            Login do Operador
          </Button>
        </Link>
      </div>

      <div className="absolute top-4 left-4 z-50  ">
        <Link href="/admin/login" target="_blank">
          <Button
            variant="outline"
            className="text-white  hover:bg-white/10 flex items-center gap-2"
          >
            <Key className="w-4 h-4" />
            
          </Button>
        </Link>
      </div>
      <FluidBackground />

      {/* Hero Section */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="flex justify-center mb-8 animate-float">
            <img
              src="https://iili.io/FFd5Yhl.png"
              alt="ConciliaBets Logo"
              width={64}
              height={64}
              className="h-auto w-auto max-w-[20%]"
            />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-brand-teal-dark">
            Conciliação e mediação entre Bets e Apostadores
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            Acesse e concilie agora mesmo! A plataforma que conecta apostadores
            e operadores para resolver disputas de forma justa, transparente e
            eficiente.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button
              asChild
              size="lg"
              className="gap-2 text-xl py-8 px-10 h-auto bg-brand-teal hover:bg-brand-teal-dark transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <Link href="/registrar-disputa/apostador">
                Sou Apostador <ArrowRight size={20} />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="gap-2 text-xl py-8 px-10 h-auto border-brand-teal text-brand-teal hover:bg-brand-teal/10 transition-all duration-300"
            >
              <Link href="/criar-conta-operador">
                Sou Operador <ArrowRight size={20} />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-brand-teal-dark">
            Por que escolher a Acordo?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-brand-teal hover:shadow-xl transition-all duration-300 hover:translate-y-[-5px]">
              <div className="w-16 h-16 bg-brand-teal/20 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Shield className="text-brand-teal w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-center text-brand-teal">
                Imparcialidade Garantida
              </h3>
              <p className="text-gray-600 text-center">
                Nossa plataforma garante um processo justo e imparcial para
                todas as partes envolvidas.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-brand-teal hover:shadow-xl transition-all duration-300 hover:translate-y-[-5px]">
              <div className="w-16 h-16 bg-brand-teal/20 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Clock className="text-brand-teal w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-center text-brand-teal">
                Resolução Rápida
              </h3>
              <p className="text-gray-600 text-center">
                Resolvemos disputas em tempo recorde, evitando processos longos
                e custosos.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-brand-teal hover:shadow-xl transition-all duration-300 hover:translate-y-[-5px]">
              <div className="w-16 h-16 bg-brand-teal/20 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Users className="text-brand-teal w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-center text-brand-teal">
                Especialistas no Assunto
              </h3>
              <p className="text-gray-600 text-center">
                Nossa equipe é composta por especialistas em apostas esportivas
                e resolução de conflitos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-gradient-teal text-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Como Funciona
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((step, i) => {
              const titles = [
                "Registre sua Disputa",
                "Envie Documentos",
                "Análise Especializada",
                "Resolução Final",
              ];
              const descriptions = [
                "Preencha o formulário com todos os detalhes da sua disputa.",
                "Anexe comprovantes e evidências que suportem seu caso.",
                "Nossa equipe analisa cuidadosamente todos os aspectos da disputa.",
                "Receba uma decisão justa e transparente em tempo recorde.",
              ];
              return (
                <div
                  key={i}
                  className="text-center bg-white/10 p-6 rounded-xl backdrop-blur-sm"
                >
                  <div className="w-16 h-16 bg-brand-green text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    {step}
                  </div>
                  <h3 className="font-semibold mb-2">{titles[i]}</h3>
                  <p className="text-white/80 text-sm">{descriptions[i]}</p>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/como-funciona"
              className="text-white hover:text-brand-green transition-colors font-medium underline underline-offset-4"
            >
              Saiba mais sobre nosso processo
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center mb-8">
            <div className="relative rounded-xl overflow-hidden shadow-2xl">
              <FallbackImage
                src="/images/user-tablet.png"
                fallbackSrc="/images/user-tablet-fallback.png"
                alt="Pessoa utilizando tablet para resolver disputa"
                className="rounded-xl"
                width={500}
                height={300}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-teal/50 to-transparent"></div>
            </div>
          </div>
          <h2 className="text-3xl font-bold mb-6 text-brand-teal-dark">
            Pronto para Resolver sua Disputa?
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Acesse e concilie agora mesmo! Registre-se na melhor plataforma de
            conciliação entre apostadores e bets do Brasil.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button
              asChild
              size="lg"
              className="gap-2 text-xl py-8 px-10 h-auto bg-brand-gold hover:bg-brand-gold-dark transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <Link href="/registrar-disputa/apostador">
                Registrar como Apostador <ArrowRight size={20} />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="gap-2 text-xl py-8 px-10 h-auto border-brand-gold text-brand-gold hover:bg-brand-gold/10 transition-all duration-300"
            >
              <Link href="/criar-conta-operador">
                Registrar como Operador <ArrowRight size={20} />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-gradient-hero text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="mb-4">
                <img
                  src="https://iili.io/FFd5Yhl.png"
                  alt="ConciliaBets Logo"
                  width={90}
                  height={90}
                  className="h-auto w-auto max-w-[50%]"
                />
              </div>
              <p className="text-sm text-white/80">
                Conflitos resolvidos. Relações equilibradas. Uma plataforma para aproximar pessoas e empresas.
              </p>
            </div>
            <div>
              <h4 className="text-white text-md font-semibold mb-4">
                Links Rápidos
              </h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    href="/"
                    className="text-white/80 hover:text-brand-green transition-colors"
                  >
                    Início
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sobre-nos"
                    className="text-white/80 hover:text-brand-green transition-colors"
                  >
                    Sobre Nós
                  </Link>
                </li>
                <li>
                  <Link
                    href="/como-funciona"
                    className="text-white/80 hover:text-brand-green transition-colors"
                  >
                    Como Funciona
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-md font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    href="/termos"
                    className="text-white/80 hover:text-brand-green transition-colors"
                  >
                    Termos de Uso
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacidade"
                    className="text-white/80 hover:text-brand-green transition-colors"
                  >
                    Política de Privacidade
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cookies"
                    className="text-white/80 hover:text-brand-green transition-colors"
                  >
                    Política de Cookies
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-md font-semibold mb-4">Contato</h4>
              <ul className="space-y-2 text-sm">
                <li className="text-white/80 hover:text-white transition-colors">
                  <a href="mailto:conciliabets@gmail.com">
                    conciliabets@gmail.com
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/20 mt-8 pt-8 text-sm text-center text-white/70">
            <p>
              &copy; {new Date().getFullYear()} Acordo. Todos os direitos
              reservados.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
