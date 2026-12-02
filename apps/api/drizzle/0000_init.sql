CREATE TYPE "public"."grupo_item" AS ENUM('Copa', 'Limpeza', 'Escritório');--> statement-breakpoint
CREATE TYPE "public"."origem" AS ENUM('manual', 'conta', 'mantimento');--> statement-breakpoint
CREATE TYPE "public"."perfil" AS ENUM('Administrador', 'Financeiro', 'Colaborador');--> statement-breakpoint
CREATE TYPE "public"."status_conta" AS ENUM('aberta', 'paga');--> statement-breakpoint
CREATE TYPE "public"."tipo" AS ENUM('E', 'S');--> statement-breakpoint
CREATE SEQUENCE "public"."categorias_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "public"."contas_pagar_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "public"."fornecedores_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "public"."itens_mantimento_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "public"."lancamentos_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "public"."movimentacoes_estoque_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "public"."usuarios_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "categorias" (
	"id" text PRIMARY KEY DEFAULT 'c' || nextval('categorias_id_seq') NOT NULL,
	"nome" text NOT NULL,
	"tipo" "tipo" NOT NULL,
	CONSTRAINT "categorias_id_tipo" UNIQUE("id","tipo")
);
--> statement-breakpoint
CREATE TABLE "configuracao" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"saldo_inicial" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "configuracao_linha_unica" CHECK ("configuracao"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE "contas_pagar" (
	"id" text PRIMARY KEY DEFAULT 'k' || nextval('contas_pagar_id_seq') NOT NULL,
	"descricao" text NOT NULL,
	"fornecedor_id" text,
	"categoria_id" text NOT NULL,
	"valor" integer NOT NULL,
	"vencimento" date NOT NULL,
	"status" "status_conta" DEFAULT 'aberta' NOT NULL,
	"pago_em" date,
	"forma" text DEFAULT '' NOT NULL,
	"recorrente" boolean DEFAULT false NOT NULL,
	"lancamento_id" text,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contas_pagar_valor_positivo" CHECK ("contas_pagar"."valor" > 0),
	CONSTRAINT "contas_pagar_pago_em" CHECK (("contas_pagar"."status" = 'paga') = ("contas_pagar"."pago_em" is not null))
);
--> statement-breakpoint
CREATE TABLE "fornecedores" (
	"id" text PRIMARY KEY DEFAULT 'f' || nextval('fornecedores_id_seq') NOT NULL,
	"nome" text NOT NULL,
	"doc" text DEFAULT '' NOT NULL,
	"tel" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "itens_mantimento" (
	"id" text PRIMARY KEY DEFAULT 'i' || nextval('itens_mantimento_id_seq') NOT NULL,
	"nome" text NOT NULL,
	"grupo" "grupo_item" NOT NULL,
	"unidade" text NOT NULL,
	"quantidade" integer DEFAULT 0 NOT NULL,
	"estoque_minimo" integer DEFAULT 0 NOT NULL,
	"excluido_em" timestamp with time zone,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "itens_mantimento_quantidade" CHECK ("itens_mantimento"."quantidade" >= 0),
	CONSTRAINT "itens_mantimento_minimo" CHECK ("itens_mantimento"."estoque_minimo" >= 0)
);
--> statement-breakpoint
CREATE TABLE "lancamentos" (
	"id" text PRIMARY KEY DEFAULT 'l' || nextval('lancamentos_id_seq') NOT NULL,
	"tipo" "tipo" NOT NULL,
	"descricao" text NOT NULL,
	"valor" integer NOT NULL,
	"data" date NOT NULL,
	"categoria_id" text NOT NULL,
	"forma" text DEFAULT '' NOT NULL,
	"fornecedor_id" text,
	"obs" text DEFAULT '' NOT NULL,
	"origem" "origem" DEFAULT 'manual' NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lancamentos_valor_positivo" CHECK ("lancamentos"."valor" > 0)
);
--> statement-breakpoint
CREATE TABLE "movimentacoes_estoque" (
	"id" text PRIMARY KEY DEFAULT 'm' || nextval('movimentacoes_estoque_id_seq') NOT NULL,
	"item_id" text NOT NULL,
	"tipo" "tipo" NOT NULL,
	"quantidade" integer NOT NULL,
	"data" date NOT NULL,
	"responsavel" text NOT NULL,
	"obs" text DEFAULT '' NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "movimentacoes_estoque_quantidade" CHECK ("movimentacoes_estoque"."quantidade" > 0)
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" text PRIMARY KEY DEFAULT 'u' || nextval('usuarios_id_seq') NOT NULL,
	"nome" text NOT NULL,
	"email" text NOT NULL,
	"senha_hash" text NOT NULL,
	"perfil" "perfil" NOT NULL,
	"trocar_senha" boolean DEFAULT true NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_email_unique" UNIQUE("email"),
	CONSTRAINT "usuarios_email_minusculo" CHECK ("usuarios"."email" = lower("usuarios"."email"))
);
--> statement-breakpoint
ALTER TABLE "contas_pagar" ADD CONSTRAINT "contas_pagar_fornecedor_id_fornecedores_id_fk" FOREIGN KEY ("fornecedor_id") REFERENCES "public"."fornecedores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_pagar" ADD CONSTRAINT "contas_pagar_categoria_id_categorias_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorias"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_pagar" ADD CONSTRAINT "contas_pagar_lancamento_id_lancamentos_id_fk" FOREIGN KEY ("lancamento_id") REFERENCES "public"."lancamentos"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lancamentos" ADD CONSTRAINT "lancamentos_fornecedor_id_fornecedores_id_fk" FOREIGN KEY ("fornecedor_id") REFERENCES "public"."fornecedores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lancamentos" ADD CONSTRAINT "lancamentos_categoria_fk" FOREIGN KEY ("categoria_id","tipo") REFERENCES "public"."categorias"("id","tipo") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movimentacoes_estoque" ADD CONSTRAINT "movimentacoes_estoque_item_id_itens_mantimento_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."itens_mantimento"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contas_pagar_vencimento_idx" ON "contas_pagar" USING btree ("vencimento");--> statement-breakpoint
CREATE INDEX "contas_pagar_categoria_idx" ON "contas_pagar" USING btree ("categoria_id");--> statement-breakpoint
CREATE INDEX "contas_pagar_fornecedor_idx" ON "contas_pagar" USING btree ("fornecedor_id");--> statement-breakpoint
CREATE INDEX "lancamentos_data_idx" ON "lancamentos" USING btree ("data");--> statement-breakpoint
CREATE INDEX "lancamentos_categoria_idx" ON "lancamentos" USING btree ("categoria_id");--> statement-breakpoint
CREATE INDEX "lancamentos_fornecedor_idx" ON "lancamentos" USING btree ("fornecedor_id");--> statement-breakpoint
CREATE INDEX "movimentacoes_estoque_item_idx" ON "movimentacoes_estoque" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX "movimentacoes_estoque_data_idx" ON "movimentacoes_estoque" USING btree ("data");