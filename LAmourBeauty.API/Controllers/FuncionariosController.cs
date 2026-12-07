
using LAmourBeauty.API.Data;
using LAmourBeauty.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace LAmourBeauty.API.Controllers
{
    [Authorize(Roles = "Admin")]
    [ApiController]
    [Route("api/[controller]")]
    public class FuncionariosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public FuncionariosController(AppDbContext context)
        {
            _context = context;
        }

        // Listar funcionários
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var funcionarios = await _context.Funcionarios
                .AsNoTracking()
                .Select(f => new
                {
                    f.Id,
                    f.Nome,
                    f.Email,
                    f.Perfil,
                    f.Ativo
                })
                .ToListAsync();

            return Ok(funcionarios);
        }

        // Buscar funcionário pelo ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var funcionario = await _context.Funcionarios
                .Where(f => f.Id == id)
                .Select(f => new
                {
                    f.Id,
                    f.Nome,
                    f.Email,
                    f.Perfil,
                    f.Ativo
                })
                .FirstOrDefaultAsync();

            if (funcionario == null)
                return NotFound("Funcionário não encontrado.");

            return Ok(funcionario);
        }

        // Cadastrar funcionário
        [HttpPost]
        public async Task<IActionResult> Cadastrar(Funcionario funcionario)
        {
            bool emailExiste = await _context.Funcionarios
                .AnyAsync(f => f.Email == funcionario.Email);

            if (emailExiste)
                return BadRequest("Este e-mail já está cadastrado.");

            funcionario.SenhaHash =
                BCrypt.Net.BCrypt.HashPassword(funcionario.SenhaHash);

            _context.Funcionarios.Add(funcionario);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(BuscarPorId),
                new { id = funcionario.Id },
                new
                {
                    funcionario.Id,
                    funcionario.Nome,
                    funcionario.Email,
                    funcionario.Perfil,
                    funcionario.Ativo
                }
            );
        }

        // Editar funcionário

        // Editar funcionário
        [HttpPut("{id}")]
        public async Task<IActionResult> Editar(int id, EditarFuncionarioDto dados)
        {
            var funcionario = await _context.Funcionarios.FindAsync(id);

            if (funcionario == null)
                return NotFound("Funcionário não encontrado.");

            if (string.IsNullOrWhiteSpace(dados.Nome) ||
                string.IsNullOrWhiteSpace(dados.Email) ||
                string.IsNullOrWhiteSpace(dados.Perfil))
            {
                return BadRequest("Preencha todos os campos obrigatórios.");
            }

            bool emailExiste = await _context.Funcionarios
                .AnyAsync(f => f.Email == dados.Email && f.Id != id);

            if (emailExiste)
                return BadRequest("Este e-mail já está cadastrado.");

            funcionario.Nome = dados.Nome;
            funcionario.Email = dados.Email;
            funcionario.Perfil = dados.Perfil;

            await _context.SaveChangesAsync();

            return Ok("Funcionário atualizado com sucesso.");
        }


        // Ativar ou desativar funcionário
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> AlterarStatus(int id)
        {
            var funcionario = await _context.Funcionarios.FindAsync(id);

            if (funcionario == null)
                return NotFound("Funcionário não encontrado.");

            funcionario.Ativo = !funcionario.Ativo;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                mensagem = "Status atualizado com sucesso.",
                funcionario.Ativo
            });
        }
    }
}

