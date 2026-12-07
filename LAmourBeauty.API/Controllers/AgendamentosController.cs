
using LAmourBeauty.API.Data;
using LAmourBeauty.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace LAmourBeauty.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AgendamentosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AgendamentosController(AppDbContext context)
        {
            _context = context;
        }

        // Listar agendamentos
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var agendamentos = await _context.Agendamentos
                .AsNoTracking()
                .Include(a => a.Cliente)
                .Include(a => a.Funcionario)
                .ToListAsync();

            return Ok(agendamentos);
        }

        // Buscar agendamento por ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var agendamento = await _context.Agendamentos
                .Include(a => a.Cliente)
                .Include(a => a.Funcionario)
                .FirstOrDefaultAsync(a => a.Id == id);

            if (agendamento == null)
                return NotFound("Agendamento não encontrado.");

            return Ok(agendamento);
        }

        // Verificar conflito de horários
        private async Task<bool> ExisteConflito(
            Agendamento agendamento,
            int? idIgnorado = null)
        {
            var inicio = agendamento.HorarioInicio;
            var fim = inicio.Add(
                TimeSpan.FromMinutes(agendamento.DuracaoMinutos));

            var horarios = await _context.Agendamentos
                .Where(a =>
                    a.FuncionarioId == agendamento.FuncionarioId &&
                    a.Data == agendamento.Data &&
                    a.Status != "Cancelado" &&
                    (!idIgnorado.HasValue || a.Id != idIgnorado.Value))
                .ToListAsync();

            return horarios.Any(a =>
            {
                var inicioExistente = a.HorarioInicio;
                var fimExistente = inicioExistente.Add(
                    TimeSpan.FromMinutes(a.DuracaoMinutos));

                return inicio < fimExistente &&
                       fim > inicioExistente;
            });
        }

        // Cadastrar agendamento
        [HttpPost]
        public async Task<IActionResult> Cadastrar(Agendamento agendamento)
        {
            if (agendamento.DuracaoMinutos <= 0 || agendamento.Valor < 0)
                return BadRequest("Informe duração e valor válidos.");

            if (agendamento.Data.Date < DateTime.Today)
                return BadRequest("Não é possível agendar para uma data passada.");

            if (agendamento.Status != "Agendado")
                return BadRequest("O novo agendamento deve ter status Agendado.");

            bool clienteExiste = await _context.Clientes
                .AnyAsync(c => c.Id == agendamento.ClienteId);

            bool funcionarioExiste = await _context.Funcionarios
                .AnyAsync(f => f.Id == agendamento.FuncionarioId && f.Ativo);

            if (!clienteExiste)
                return BadRequest("Cliente não encontrado.");

            if (!funcionarioExiste)
                return BadRequest("Funcionário não encontrado ou inativo.");

            if (await ExisteConflito(agendamento))
                return Conflict("Este funcionário já possui um agendamento nesse horário.");

            _context.Agendamentos.Add(agendamento);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(BuscarPorId),
                new { id = agendamento.Id },
                agendamento);
        }

        // Editar agendamento
        [HttpPut("{id}")]
        public async Task<IActionResult> Editar(
            int id, Agendamento dados)
        {
            var agendamento = await _context.Agendamentos.FindAsync(id);

            if (agendamento == null)
                return NotFound("Agendamento não encontrado.");

            if (dados.DuracaoMinutos <= 0 || dados.Valor < 0)
                return BadRequest("Informe duração e valor válidos.");

            if (dados.Status == "Cancelado")
                return BadRequest("Utilize a rota de cancelamento.");

            if (dados.Status != "Agendado" && dados.Status != "Concluído")
                return BadRequest("Status inválido.");

            bool clienteExiste = await _context.Clientes
                .AnyAsync(c => c.Id == dados.ClienteId);

            bool funcionarioExiste = await _context.Funcionarios
                .AnyAsync(f => f.Id == dados.FuncionarioId && f.Ativo);

            if (!clienteExiste || !funcionarioExiste)
                return BadRequest("Cliente ou funcionário inválido ou inativo.");

            if (await ExisteConflito(dados, id))
                return Conflict("Este funcionário já possui um agendamento nesse horário.");

            agendamento.ClienteId = dados.ClienteId;
            agendamento.FuncionarioId = dados.FuncionarioId;
            agendamento.Procedimento = dados.Procedimento;
            agendamento.Valor = dados.Valor;
            agendamento.DuracaoMinutos = dados.DuracaoMinutos;
            agendamento.Data = dados.Data;
            agendamento.HorarioInicio = dados.HorarioInicio;
            agendamento.Status = dados.Status;

            await _context.SaveChangesAsync();

            return Ok("Agendamento atualizado com sucesso.");
        }

        // Cancelar agendamento
        [HttpPatch("{id}/cancelar")]
        public async Task<IActionResult> Cancelar(int id)
        {
            var agendamento = await _context.Agendamentos.FindAsync(id);

            if (agendamento == null)
                return NotFound("Agendamento não encontrado.");

            if (agendamento.Status == "Cancelado")
                return BadRequest("Este agendamento já está cancelado.");

            agendamento.Status = "Cancelado";

            await _context.SaveChangesAsync();

            return Ok("Agendamento cancelado com sucesso.");
        }
    }
}
