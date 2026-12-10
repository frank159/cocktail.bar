
"use client";

import {
    createContext,
    type FormEvent,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Title from "@/app/componentes/Title/Title";

// Evento à venda: atualize aqui sempre que trocar o flyer.
const EVENT = { name: "Boombap Club", date: "18/12", time: "22:30" };
const MAX_TICKETS = 10;
const WHATSAPP_NUMBER = "5541996262562";

// Código propositalmente fictício: não é um código PIX bancário.
const DEMO_PIX_CODE = "PIX-TESTE-BOOMBAP-1812";

type ReservationContextValue = {
    openReservation: (space?: string) => void;
    openTickets: () => void;
};

const ReservationContext = createContext<ReservationContextValue | null>(null);

export function useReservation() {
    const context = useContext(ReservationContext);

    if (!context) {
        throw new Error(
            "useReservation deve ser usado dentro de ReservationProvider.",
        );
    }

    return context;
}

const fieldClass =
    "mt-1.5 w-full rounded-none border border-white/25 bg-white/5 px-3 py-2.5 font-asap text-base text-white outline-none transition-colors placeholder:text-white/35 focus:border-[#00b4d8] [color-scheme:dark] [&>option]:bg-[#270600]";

const labelClass = "block font-asap text-sm text-white/70";

const buttonClass =
    "inline-block cursor-pointer border border-[#00b4d8] px-6 py-2 text-center font-asap text-base text-white transition-colors duration-300 hover:bg-[#00b4d8] hover:text-[#270600] disabled:cursor-wait disabled:opacity-60";

function localDateString() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatCpf(value: string) {
    return value
        .replace(/\D/g, "")
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

// Campo invisível: se vier preenchido, é um robô.
function Honeypot({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <label
            aria-hidden="true"
            className="absolute -left-[10000px] h-px w-px overflow-hidden"
        >
            Não preencher
            <input
                tabIndex={-1}
                autoComplete="off"
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
        </label>
    );
}

function Consent({
    checked,
    onChange,
    children,
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    children: ReactNode;
}) {
    return (
        <label className="flex cursor-pointer items-start gap-3 font-asap text-sm text-white/75">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                required
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#00b4d8]"
            />
            <span>{children}</span>
        </label>
    );
}

function ModalShell({
    title,
    accent,
    description,
    locked = false,
    onClose,
    children,
}: {
    title: string;
    accent: string;
    description: string;
    locked?: boolean;
    onClose: () => void;
    children: ReactNode;
}) {
    const titleId = useId();

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !locked) onClose();
        };

        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [locked, onClose]);

    return (
        <motion.div
            className="fixed inset-0 z-[500] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !locked) {
                    onClose();
                }
            }}
            role="presentation"
        >
            <motion.section
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative max-h-[92dvh] w-full max-w-[650px] overflow-y-auto overscroll-contain border border-[#00b4d8]/50 bg-[#270600] px-5 py-7 text-white shadow-2xl sm:px-8 sm:py-9"
                initial={{ opacity: 0, y: 22, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.99 }}
                transition={{
                    duration: 0.28,
                    ease: [0.22, 1, 0.36, 1],
                }}
            >
                <button
                    type="button"
                    onClick={onClose}
                    disabled={locked}
                    aria-label="Fechar"
                    className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center border border-white/30 text-white transition-colors hover:border-[#00b4d8] hover:text-[#00b4d8] disabled:opacity-40"
                >
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    >
                        <path d="M5 5L19 19M19 5L5 19" />
                    </svg>
                </button>

                <header className="pr-10">
                    <div id={titleId} className="flex items-center gap-3">
                        <Title as="h2">{title}</Title>
                        <Image
                            src="/imgs/Star1.png"
                            alt=""
                            width={48}
                            height={48}
                            className="hidden h-auto w-12 shrink-0 sm:block"
                        />
                    </div>

                    <p className="mt-2 w-fit -rotate-3 font-beth-ellen text-sm text-[#00b4d8] sm:text-base">
                        {accent}
                    </p>

                    <p className="mt-4 font-asap text-base text-white/80">
                        {description}
                    </p>
                </header>

                {children}
            </motion.section>
        </motion.div>
    );
}

/* -------------------------------------------------------------------------- */
/*                         COMPRA DE INGRESSOS                                */
/* -------------------------------------------------------------------------- */

type TicketStep = "details" | "payment" | "success";

function TicketModal({ onClose }: { onClose: () => void }) {
    const [name, setName] = useState("");
    const [cpf, setCpf] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");

    const [quantity, setQuantity] = useState(1);
    const [companions, setCompanions] = useState<string[]>([]);

    const [adult, setAdult] = useState(false);
    const [consent, setConsent] = useState(false);
    const [website, setWebsite] = useState("");

    const [paymentMethod, setPaymentMethod] = useState("pix");
    const [step, setStep] = useState<TicketStep>("details");

    const [isProcessing, setIsProcessing] = useState(false);
    const [confirmDemo, setConfirmDemo] = useState(false);
    const [copyStatus, setCopyStatus] = useState("");
    const [whatsappUrl, setWhatsappUrl] = useState("");

    const updateCompanion = (index: number, value: string) => {
        setCompanions((current) => {
            const next = [...current];
            next[index] = value;
            return next;
        });
    };

    /* ---------------------------------------------------------------------- */
    /*                        PRIMEIRA ETAPA                                   */
    /* ---------------------------------------------------------------------- */

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (website.trim()) return;

        setStep("payment");
    };

    /* ---------------------------------------------------------------------- */
    /*                       CÓDIGO PIX DEMONSTRATIVO                         */
    /* ---------------------------------------------------------------------- */

    const handleCopyPix = async () => {
        try {
            await navigator.clipboard.writeText(DEMO_PIX_CODE);
            setCopyStatus("Código demonstrativo copiado!");
        } catch {
            setCopyStatus(
                "Não foi possível copiar. Você pode selecionar o código manualmente.",
            );
        }
    };

    /* ---------------------------------------------------------------------- */
    /*                    SIMULAÇÃO DO PAGAMENTO                               */
    /* ---------------------------------------------------------------------- */

    const handlePaymentSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isProcessing || !confirmDemo) return;

        setIsProcessing(true);

        // SIMULAÇÃO: nenhuma cobrança ou transação bancária é realizada.
        window.setTimeout(() => {
            const guestNames = Array.from(
                { length: quantity - 1 },
                (_, index) => (companions[index] ?? "").trim(),
            );

            const message = [
                "Olá! ;) Finalizei meu pedido de ingressos.",
                "",
                `Evento: ${EVENT.name} (${EVENT.date} às ${EVENT.time})`,
                `Quantidade: ${quantity}`,
                `Nome: ${name.trim()}`,
                `CPF: ${cpf}`,
                `WhatsApp: ${phone.trim()}`,
                `E-mail: ${email.trim()}`,
                ...(guestNames.length
                    ? [`Acompanhantes: ${guestNames.join(", ")}`]
                    : []),
                `Pagamento escolhido: ${paymentMethod.toUpperCase()}`,
                "Status: pagamento simulado em ambiente de demonstração.",
                "Nenhuma cobrança real foi realizada.",
            ].join("\n");

            const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

            setWhatsappUrl(url);
            setIsProcessing(false);
            setStep("success");
        }, 1000);
    };

    const stepperClass =
        "flex h-11 w-11 cursor-pointer items-center justify-center text-xl text-[#00b4d8] transition-colors hover:bg-[#00b4d8] hover:text-[#270600] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#00b4d8]";

    return (
        <ModalShell
            onClose={onClose}
            locked={isProcessing}
            title={
                step === "success"
                    ? "Pagamento aprovado!"
                    : step === "payment"
                      ? "Pagamento"
                      : "Ingressos"
            }
            accent={
                step === "success"
                    ? "deu bom! ;)"
                    : step === "payment"
                      ? "= falta pouco"
                      : "= sua nova memória favorita"
            }
            description={
                step === "success"
                    ? "Seu pagamento de demonstração foi aprovado com sucesso."
                    : step === "payment"
                      ? "Confira os dados do seu pedido e prossiga com a simulação do pagamento via PIX."
                      : `${EVENT.name} · ${EVENT.date} às ${EVENT.time}. Preencha seus dados para pedir os ingressos.`
            }
        >
            {/* ------------------------------------------------------------ */}
            {/*                      ETAPA 1: DADOS                          */}
            {/* ------------------------------------------------------------ */}

            {step === "details" && (
                <form
                    onSubmit={handleSubmit}
                    className="mt-6 space-y-4"
                >
                    <div className="flex items-center justify-between gap-4 border-y border-white/15 py-3">
                        <span
                            id="ticket-quantity"
                            className="font-asap text-base text-white"
                        >
                            Quantos ingressos?
                        </span>

                        <div
                            role="group"
                            aria-labelledby="ticket-quantity"
                            className="flex items-center border border-[#00b4d8]"
                        >
                            <button
                                type="button"
                                aria-label="Diminuir quantidade"
                                disabled={quantity === 1}
                                onClick={() =>
                                    setQuantity((current) => current - 1)
                                }
                                className={stepperClass}
                            >
                                −
                            </button>

                            <output
                                aria-live="polite"
                                className="w-10 text-center font-asap text-lg"
                            >
                                {quantity}
                            </output>

                            <button
                                type="button"
                                aria-label="Aumentar quantidade"
                                disabled={quantity === MAX_TICKETS}
                                onClick={() =>
                                    setQuantity((current) => current + 1)
                                }
                                className={stepperClass}
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <label className={labelClass}>
                        Nome completo *
                        <input
                            className={fieldClass}
                            name="name"
                            autoComplete="name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Como está no documento"
                            maxLength={120}
                            required
                        />
                    </label>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className={labelClass}>
                            CPF *
                            <input
                                className={fieldClass}
                                name="cpf"
                                inputMode="numeric"
                                autoComplete="off"
                                value={cpf}
                                onChange={(event) =>
                                    setCpf(formatCpf(event.target.value))
                                }
                                placeholder="000.000.000-00"
                                pattern="\d{3}\.\d{3}\.\d{3}-\d{2}"
                                title="Digite os 11 números do CPF"
                                required
                            />
                        </label>

                        <label className={labelClass}>
                            WhatsApp *
                            <input
                                className={fieldClass}
                                name="phone"
                                type="tel"
                                autoComplete="tel"
                                value={phone}
                                onChange={(event) =>
                                    setPhone(event.target.value)
                                }
                                placeholder="(41) 99999-9999"
                                maxLength={30}
                                required
                            />
                        </label>
                    </div>

                    <label className={labelClass}>
                        E-mail *
                        <input
                            className={fieldClass}
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            placeholder="voce@email.com"
                            maxLength={254}
                            required
                        />
                    </label>

                    {Array.from(
                        { length: quantity - 1 },
                        (_, index) => (
                            <label key={index} className={labelClass}>
                                Nome do {index + 2}º participante *
                                <input
                                    className={fieldClass}
                                    value={companions[index] ?? ""}
                                    onChange={(event) =>
                                        updateCompanion(
                                            index,
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Nome completo"
                                    maxLength={120}
                                    required
                                />
                            </label>
                        ),
                    )}

                    {/* Método de pagamento */}

                    <label className={labelClass}>
                        Método de pagamento *

                        <select
                            className={fieldClass}
                            value={paymentMethod}
                            onChange={(event) =>
                                setPaymentMethod(event.target.value)
                            }
                            required
                        >
                            <option value="pix">PIX</option>
                        </select>
                    </label>

                    <div className="flex items-center gap-3 border border-[#00b4d8]/30 bg-[#00b4d8]/5 p-3">
                        <svg
                            viewBox="0 0 24 24"
                            className="h-8 w-8 shrink-0 text-[#00b4d8]"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                        >
                            <path d="M7 7h3v3H7zM14 7h3v3h-3zM7 14h3v3H7zM14 14h3v3h-3z" />
                            <path d="M10 8.5h4M8.5 10v4M15.5 10v4M10 15.5h4" />
                        </svg>

                        <div>
                            <p className="font-asap text-sm font-semibold text-white">
                                PIX
                            </p>
                            <p className="font-asap text-xs text-white/50">
                                Pagamento rápido e prático.
                            </p>
                        </div>
                    </div>

                    <Honeypot
                        value={website}
                        onChange={setWebsite}
                    />

                    <Consent checked={adult} onChange={setAdult}>
                        Todos os participantes têm 18 anos ou mais e
                        levarão documento com foto. *
                    </Consent>

                    <Consent checked={consent} onChange={setConsent}>
                        Concordo com o uso dos meus dados pela equipe do
                        Cocktail Blue Bar para tratar este pedido. *
                    </Consent>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                        <span className="font-asap text-xs text-white/50">
                            * Campos obrigatórios
                        </span>

                        <button type="submit" className={buttonClass}>
                            Continuar para pagamento
                        </button>
                    </div>
                </form>
            )}

            {/* ------------------------------------------------------------ */}
            {/*                     ETAPA 2: PAGAMENTO PIX                   */}
            {/* ------------------------------------------------------------ */}

            {step === "payment" && (
                <form
                    onSubmit={handlePaymentSubmit}
                    className="mt-6 space-y-5"
                >
                    <div className="border-y border-white/15 py-4">
                        <p className="font-asap text-xs uppercase tracking-widest text-white/50">
                            Resumo do pedido
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-4">
                            <div>
                                <p className="font-asap text-lg font-semibold text-white">
                                    {EVENT.name}
                                </p>
                                <p className="font-asap text-sm text-white/60">
                                    {EVENT.date} · {EVENT.time}
                                </p>
                            </div>

                            <div className="text-right">
                                <p className="font-asap text-2xl font-semibold text-[#00b4d8]">
                                    {quantity}x
                                </p>
                                <p className="font-asap text-xs text-white/50">
                                    ingressos
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 flex justify-between border-t border-white/10 pt-3">
                            <span className="font-asap text-sm text-white/60">
                                Método escolhido
                            </span>
                            <span className="font-asap text-sm font-semibold text-[#00b4d8]">
                                PIX
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col items-center border border-[#00b4d8]/40 bg-white/[0.03] p-5 text-center">
                        <div className="flex h-16 w-16 items-center justify-center border border-[#00b4d8] text-[#00b4d8]">
                            <svg
                                viewBox="0 0 24 24"
                                className="h-10 w-10"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                            >
                                <path d="M7 7h3v3H7zM14 7h3v3h-3zM7 14h3v3H7zM14 14h3v3h-3z" />
                                <path d="M10 8.5h4M8.5 10v4M15.5 10v4M10 15.5h4" />
                            </svg>
                        </div>

                        <h3 className="mt-4 font-asap text-xl font-semibold text-white">
                            Pagamento via PIX
                        </h3>

                        <p className="mt-2 max-w-sm font-asap text-sm leading-relaxed text-white/60">
                            Esta é uma tela de demonstração. O código abaixo
                            é fictício e não corresponde a uma chave PIX real.
                        </p>

                        <label className={`${labelClass} mt-5 w-full text-left`}>
                            Código PIX demonstrativo

                            <input
                                className={`${fieldClass} text-center text-[#00b4d8]`}
                                value={DEMO_PIX_CODE}
                                readOnly
                                aria-label="Código PIX de demonstração"
                            />
                        </label>

                        <button
                            type="button"
                            onClick={handleCopyPix}
                            className="mt-3 cursor-pointer font-asap text-sm text-[#00b4d8] underline underline-offset-4 hover:text-white"
                        >
                            Copiar código demonstrativo
                        </button>

                        <p
                            aria-live="polite"
                            className="mt-2 min-h-5 font-asap text-xs text-white/60"
                        >
                            {copyStatus}
                        </p>
                    </div>

                    <div className="border border-yellow-400/30 bg-yellow-400/5 p-3">
                        <p className="font-asap text-xs leading-relaxed text-yellow-100/80">
                            Atenção: nenhum valor será cobrado. Ao clicar em
                            simular pagamento, o sistema exibirá uma aprovação
                            fictícia apenas para demonstrar o funcionamento
                            da etapa.
                        </p>
                    </div>

                    <Consent
                        checked={confirmDemo}
                        onChange={setConfirmDemo}
                    >
                        Estou ciente de que este pagamento é apenas uma
                        simulação e não haverá cobrança real. *
                    </Consent>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                        <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => setStep("details")}
                            className="cursor-pointer px-3 py-2 font-asap text-sm text-white/60 transition hover:text-white disabled:opacity-40"
                        >
                            Voltar aos dados
                        </button>

                        <button
                            type="submit"
                            disabled={isProcessing || !confirmDemo}
                            className={buttonClass}
                        >
                            {isProcessing
                                ? "Processando..."
                                : "Simular pagamento PIX"}
                        </button>
                    </div>
                </form>
            )}

            {/* ------------------------------------------------------------ */}
            {/*                    ETAPA 3: SUCESSO                           */}
            {/* ------------------------------------------------------------ */}

            {step === "success" && (
                <div className="mt-8">
                    <div className="flex flex-col items-center border border-[#00b4d8]/40 bg-[#00b4d8]/5 px-5 py-8 text-center">
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                                type: "spring",
                                stiffness: 180,
                                damping: 12,
                            }}
                            className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#00b4d8] text-[#00b4d8]"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="h-11 w-11"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M5 12.5L10 17L19 7" />
                            </svg>
                        </motion.div>

                        <h3 className="mt-5 font-asap text-2xl font-bold uppercase text-white">
                            Pagamento aprovado!
                        </h3>

                        <p className="mt-3 max-w-sm font-asap text-sm leading-relaxed text-white/70">
                            Sua simulação de pagamento PIX foi concluída
                            com sucesso. O pedido está aprovado neste
                            ambiente de demonstração.
                        </p>

                        <span className="mt-4 border border-[#00b4d8]/40 px-4 py-2 font-asap text-xs uppercase tracking-widest text-[#00b4d8]">
                            Pagamento fictício · Teste
                        </span>
                    </div>

                    <div className="mt-5 border-y border-white/15 py-4">
                        <div className="flex justify-between gap-3 font-asap text-sm">
                            <span className="text-white/50">Evento</span>
                            <span className="text-white">{EVENT.name}</span>
                        </div>

                        <div className="mt-3 flex justify-between gap-3 font-asap text-sm">
                            <span className="text-white/50">Ingressos</span>
                            <span className="text-white">{quantity}</span>
                        </div>

                        <div className="mt-3 flex justify-between gap-3 font-asap text-sm">
                            <span className="text-white/50">Pagamento</span>
                            <span className="text-[#00b4d8]">PIX · Teste</span>
                        </div>
                    </div>

                    <p className="mt-4 font-asap text-xs leading-relaxed text-white/45">
                        Esta confirmação não representa uma transação
                        financeira real e não gera ingressos válidos.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={buttonClass}
                        >
                            Enviar pedido pelo WhatsApp
                        </a>

                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer px-4 py-2 font-asap text-base text-white/60 transition hover:text-white"
                        >
                            Fechar
                        </button>
                    </div>
                </div>
            )}
        </ModalShell>
    );
}

/* -------------------------------------------------------------------------- */
/*                          FORMULÁRIO DE RESERVAS                             */
/* -------------------------------------------------------------------------- */

function ReservationModal({
    initialSpace,
    onClose,
}: {
    initialSpace: string;
    onClose: () => void;
}) {
    const [fields, setFields] = useState({
        name: "",
        email: "",
        phone: "",
        eventType: "",
        date: "",
        time: "",
        guests: "2",
        space: initialSpace,
        message: "",
        consent: false,
    });

    const [website, setWebsite] = useState("");
    const [today] = useState(localDateString);
    const [status, setStatus] = useState<
        "idle" | "sending" | "success" | "error"
    >("idle");

    const [errorMessage, setErrorMessage] = useState("");

    const updateField = <K extends keyof typeof fields>(
        key: K,
        value: (typeof fields)[K],
    ) => {
        setFields((current) => ({
            ...current,
            [key]: value,
        }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (status === "sending" || website.trim()) return;

        try {
            setStatus("sending");
            setErrorMessage("");

            const response = await fetch("/api/reservas", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...fields,
                    website,
                }),
            });

            const result = (await response.json()) as {
                message?: string;
            };

            if (!response.ok) {
                throw new Error(
                    result.message ||
                        "Não foi possível enviar sua solicitação.",
                );
            }

            setStatus("success");
        } catch (error) {
            setStatus("error");

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Não foi possível enviar agora. Tente novamente em instantes.",
            );
        }
    };

    const success = status === "success";

    return (
        <ModalShell
            onClose={onClose}
            locked={status === "sending"}
            title={success ? "Enviado" : "Reservas"}
            accent={success ? "até já ;)" : "o balcão te espera"}
            description={
                success
                    ? "Recebemos seu pedido. Nossa equipe vai entrar em contato para confirmar a disponibilidade."
                    : "Conte os detalhes e nossa equipe entra em contato para confirmar sua reserva."
            }
        >
            {success ? (
                <button
                    type="button"
                    onClick={onClose}
                    className={`mt-8 ${buttonClass}`}
                >
                    Fechar
                </button>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    className="mt-6 space-y-4"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className={labelClass}>
                            Nome do responsável *
                            <input
                                className={fieldClass}
                                name="name"
                                autoComplete="name"
                                value={fields.name}
                                onChange={(event) =>
                                    updateField("name", event.target.value)
                                }
                                placeholder="Seu nome completo"
                                maxLength={120}
                                required
                            />
                        </label>

                        <label className={labelClass}>
                            Telefone / WhatsApp *
                            <input
                                className={fieldClass}
                                name="phone"
                                type="tel"
                                autoComplete="tel"
                                value={fields.phone}
                                onChange={(event) =>
                                    updateField("phone", event.target.value)
                                }
                                placeholder="(41) 99999-9999"
                                maxLength={30}
                                required
                            />
                        </label>
                    </div>

                    <label className={labelClass}>
                        E-mail *
                        <input
                            className={fieldClass}
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={fields.email}
                            onChange={(event) =>
                                updateField("email", event.target.value)
                            }
                            placeholder="voce@email.com"
                            maxLength={254}
                            required
                        />
                    </label>

                    <label className={labelClass}>
                        Tipo de evento *
                        <select
                            className={fieldClass}
                            name="eventType"
                            value={fields.eventType}
                            onChange={(event) =>
                                updateField("eventType", event.target.value)
                            }
                            required
                        >
                            <option value="">Selecione uma ocasião</option>
                            <option value="Aniversário">Aniversário</option>
                            <option value="Confraternização">
                                Confraternização
                            </option>
                            <option value="Encontro especial">
                                Encontro especial
                            </option>
                            <option value="Evento corporativo">
                                Evento corporativo
                            </option>
                            <option value="Outro">Outro</option>
                        </select>
                    </label>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <label className={labelClass}>
                            Data desejada *
                            <input
                                className={fieldClass}
                                name="date"
                                type="date"
                                min={today}
                                value={fields.date}
                                onChange={(event) =>
                                    updateField("date", event.target.value)
                                }
                                required
                            />
                        </label>

                        <label className={labelClass}>
                            Horário *
                            <input
                                className={fieldClass}
                                name="time"
                                type="time"
                                value={fields.time}
                                onChange={(event) =>
                                    updateField("time", event.target.value)
                                }
                                required
                            />
                        </label>

                        <label className={labelClass}>
                            Convidados *
                            <select
                                className={fieldClass}
                                name="guests"
                                value={fields.guests}
                                onChange={(event) =>
                                    updateField("guests", event.target.value)
                                }
                                required
                            >
                                {Array.from(
                                    { length: 19 },
                                    (_, index) => String(index + 2),
                                ).map((number) => (
                                    <option key={number} value={number}>
                                        {number === "20"
                                            ? "20 ou mais"
                                            : `${number} pessoas`}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <label className={labelClass}>
                        Observações (opcional)
                        <textarea
                            className={`${fieldClass} min-h-20 resize-y`}
                            name="message"
                            value={fields.message}
                            onChange={(event) =>
                                updateField("message", event.target.value)
                            }
                            placeholder="Conte um pouco sobre a ocasião."
                            maxLength={1500}
                            rows={3}
                        />
                    </label>

                    <Honeypot
                        value={website}
                        onChange={setWebsite}
                    />

                    <Consent
                        checked={fields.consent}
                        onChange={(checked) =>
                            updateField("consent", checked)
                        }
                    >
                        Concordo com o uso dos meus dados pela equipe do
                        Cocktail Blue Bar para tratar esta solicitação. *
                    </Consent>

                    {status === "error" && (
                        <p
                            role="alert"
                            className="border border-red-400/50 bg-red-500/10 px-3 py-2 font-asap text-sm text-red-200"
                        >
                            {errorMessage}
                        </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                        <span className="font-asap text-xs text-white/50">
                            * Campos obrigatórios
                        </span>

                        <button
                            type="submit"
                            disabled={status === "sending"}
                            className={buttonClass}
                        >
                            {status === "sending"
                                ? "Enviando..."
                                : "Enviar solicitação"}
                        </button>
                    </div>
                </form>
            )}
        </ModalShell>
    );
}

/* -------------------------------------------------------------------------- */
/*                           RESERVATION PROVIDER                              */
/* -------------------------------------------------------------------------- */

type ModalState = {
    type: "tickets" | "reservation";
    space: string;
    id: number;
};

export default function ReservationProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [modal, setModal] = useState<ModalState | null>(null);
    const instanceRef = useRef(0);
    const hasHistoryEntryRef = useRef(false);

    useEffect(() => {
        const handlePopState = () => {
            if (!hasHistoryEntryRef.current) return;

            hasHistoryEntryRef.current = false;
            setModal(null);
        };

        window.addEventListener("popstate", handlePopState);

        return () => {
            window.removeEventListener("popstate", handlePopState);
        };
    }, []);

    const openModal = useCallback(
        (type: ModalState["type"], space = "") => {
            // Faz o botão voltar do celular fechar o modal.
            if (!hasHistoryEntryRef.current) {
                window.history.pushState(
                    { reservationModal: true },
                    "",
                );

                hasHistoryEntryRef.current = true;
            }

            instanceRef.current += 1;

            setModal({
                type,
                space,
                id: instanceRef.current,
            });
        },
        [],
    );

    const closeModal = useCallback(() => {
        setModal(null);

        if (hasHistoryEntryRef.current) {
            hasHistoryEntryRef.current = false;
            window.history.back();
        }
    }, []);

    const contextValue = useMemo(
        () => ({
            openReservation: (space?: string) =>
                openModal("reservation", space),
            openTickets: () => openModal("tickets"),
        }),
        [openModal],
    );

    return (
        <ReservationContext.Provider value={contextValue}>
            {children}

            <AnimatePresence>
                {modal?.type === "tickets" && (
                    <TicketModal
                        key={modal.id}
                        onClose={closeModal}
                    />
                )}

                {modal?.type === "reservation" && (
                    <ReservationModal
                        key={modal.id}
                        initialSpace={modal.space}
                        onClose={closeModal}
                    />
                )}
            </AnimatePresence>
        </ReservationContext.Provider>
    );
}
