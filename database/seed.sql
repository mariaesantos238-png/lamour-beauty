
USE LAmourBeauty;
GO

-- ==========================================
-- PROJETO: L'AMOUR BEAUTY
-- SCRIPT: INSERCAO DE DADOS INICIAIS (SEED)
-- ==========================================

-- INSERIR CLIENTES DE EXEMPLO

IF NOT EXISTS (SELECT 1 FROM clientes WHERE telefone = '79999990001')
BEGIN
    INSERT INTO clientes (nome, telefone, email, observacoes)
    VALUES
    ('Ana Clara Souza', '79999990001', 'ana@email.com', 'Prefere atendimento pela manhã'),
    ('Mariana Oliveira', '79999990002', 'mariana@email.com', NULL),
    ('Juliana Santos', '79999990003', 'juliana@email.com', 'Cliente frequente'),
    ('Beatriz Costa', '79999990004', 'beatriz@email.com', NULL),
    ('Camila Almeida', '79999990005', 'camila@email.com', 'Tem preferência por atendimento à tarde');
END;
GO

-- CONFERIR OS CLIENTES CADASTRADOS

SELECT * FROM clientes;
GO
