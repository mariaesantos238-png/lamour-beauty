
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
    public class ClientesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ClientesController(AppDbContext context)
        {
            _context = context;
        }

        // Listar todos os clientes
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var clientes = await _context.Clientes
                .AsNoTracking()
                .ToListAsync();

            return Ok(clientes);
        }

        // Buscar cliente pelo ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var cliente = await _context.Clientes.FindAsync(id);

            if (cliente == null)
                return NotFound("Cliente não encontrado.");

            return Ok(cliente);
        }

        // Cadastrar cliente
        [HttpPost]
        public async Task<IActionResult> Cadastrar(Cliente cliente)
        {
            if (!string.IsNullOrWhiteSpace(cliente.Cpf))
            {
                bool cpfExiste = await _context.Clientes
                    .AnyAsync(c => c.Cpf == cliente.Cpf);

                if (cpfExiste)
                    return BadRequest("Este CPF já está cadastrado.");
            }

            _context.Clientes.Add(cliente);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(BuscarPorId),
                new { id = cliente.Id },
                cliente
            );
        }

        // Editar cliente
        [HttpPut("{id}")]
        public async Task<IActionResult> Editar(int id, Cliente cliente)
        {
            if (id != cliente.Id)
                return BadRequest("O ID informado não corresponde ao cliente.");

            var clienteExistente = await _context.Clientes.FindAsync(id);

            if (clienteExistente == null)
                return NotFound("Cliente não encontrado.");

            if (!string.IsNullOrWhiteSpace(cliente.Cpf))
            {
                bool cpfExiste = await _context.Clientes
                    .AnyAsync(c => c.Cpf == cliente.Cpf && c.Id != id);

                if (cpfExiste)
                    return BadRequest("Este CPF já está cadastrado.");
            }

            clienteExistente.Nome = cliente.Nome;
            clienteExistente.Telefone = cliente.Telefone;
            clienteExistente.Email = cliente.Email;
            clienteExistente.Cpf = cliente.Cpf;
            clienteExistente.Observacoes = cliente.Observacoes;

            await _context.SaveChangesAsync();

            return Ok(clienteExistente);
    
       
        }

        // Excluir cliente
        [HttpDelete("{id}")]
        public async Task<IActionResult> Excluir(int id)
        {
            var cliente = await _context.Clientes.FindAsync(id);

            if (cliente == null)
                return NotFound("Cliente não encontrado.");

            bool possuiAgendamentos = await _context.Agendamentos
                .AnyAsync(a => a.ClienteId == id);

            if (possuiAgendamentos)
                return BadRequest(
                    "Não é possível excluir esta cliente porque ela possui agendamentos registrados."
                );

            _context.Clientes.Remove(cliente);

            await _context.SaveChangesAsync();

            return Ok("Cliente excluído com sucesso.");
        }

    }
}
