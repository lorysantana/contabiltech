-- Dados com que todo banco começa, inclusive o de produção.
-- Categorias padrão da RN02, com os mesmos ids do protótipo (c10 é Mantimentos, usada nas compras da RN06).
INSERT INTO "categorias" ("id", "nome", "tipo") VALUES
	('c1', 'Honorários contábeis', 'E'),
	('c2', 'Serviços avulsos', 'E'),
	('c3', 'Reembolsos', 'E'),
	('c4', 'Folha de pagamento', 'S'),
	('c5', 'Aluguel', 'S'),
	('c6', 'Energia elétrica', 'S'),
	('c7', 'Internet e telefone', 'S'),
	('c8', 'Software e sistemas', 'S'),
	('c9', 'Impostos e taxas', 'S'),
	('c10', 'Mantimentos', 'S'),
	('c11', 'Material de escritório', 'S'),
	('c12', 'Manutenção', 'S');--> statement-breakpoint
SELECT setval('categorias_id_seq', 12);--> statement-breakpoint
-- Saldo inicial do caixa: 0 até o ERM informar o valor real.
INSERT INTO "configuracao" ("id", "saldo_inicial") VALUES (1, 0);
