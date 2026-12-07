
using LAmourBeauty.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace LAmourBeauty.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> Resumo()
        {
            var hoje = DateTime.Today;

            var agendamentosHoje = await _context.Agendamentos
                .CountAsync(a =>
                    a.Data == hoje &&
                    a.Status != "Cancelado");

            var clientesCadastrados = await _context.Clientes
                .CountAsync();

            var agendamentosConcluidos = await _context.Agendamentos
                .CountAsync(a => a.Status == "Concluído");

            var agendamentosCancelados = await _context.Agendamentos
                .CountAsync(a => a.Status == "Cancelado");

            return Ok(new
            {
                AgendamentosHoje = agendamentosHoje,
                ClientesCadastrados = clientesCadastrados,
                AgendamentosConcluidos = agendamentosConcluidos,
                AgendamentosCancelados = agendamentosCancelados
            });
        }
    }
}
