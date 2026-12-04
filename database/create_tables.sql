
-- ==========================================
-- PROJETO: L'AMOUR BEAUTY
-- SCRIPT: CRIACAO DO BANCO DE DADOS (DDL)
-- ==========================================

-- 1. CRIAR O BANCO DE DADOS
CREATE DATABASE LAmourBeauty;
GO

-- 2. SELECIONAR O BANCO DE DADOS
USE LAmourBeauty;
GO

-- 3. CRIAR A TABELA DE FUNCIONARIOS
CREATE TABLE funcionarios (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    perfil VARCHAR(20) NOT NULL,
    ativo BIT NOT NULL DEFAULT 1,

    CONSTRAINT CK_funcionarios_perfil
    CHECK (perfil IN ('Admin', 'Funcionario'))
);
GO

-- 4. CRIAR A TABELA DE CLIENTES
CREATE TABLE clientes (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(150) NULL,
    observacoes VARCHAR(500) NULL
);
GO

-- 5. CRIAR A TABELA DE AGENDAMENTOS
CREATE TABLE agendamentos (
    id INT IDENTITY(1,1) PRIMARY KEY,
    cliente_id INT NOT NULL,
    funcionario_id INT NOT NULL,
    procedimento VARCHAR(150) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    duracao_minutos INT NOT NULL,
    data DATE NOT NULL,
    horario_inicio TIME NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Agendado',

    CONSTRAINT FK_agendamentos_clientes
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),

    CONSTRAINT FK_agendamentos_funcionarios
    FOREIGN KEY (funcionario_id) REFERENCES funcionarios(id),

    CONSTRAINT CK_agendamentos_valor
    CHECK (valor >= 0),

    CONSTRAINT CK_agendamentos_duracao
    CHECK (duracao_minutos > 0),

    CONSTRAINT CK_agendamentos_status
    CHECK (status IN ('Agendado', 'Concluído', 'Cancelado'))
);
GO
