
using LAmourBeauty.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LAmourBeauty.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ConexaoController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ConexaoController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> Verificar()
        {
            bool conectado = await _context.Database.CanConnectAsync();

            if (!conectado)
                return StatusCode(503, "Não foi possível conectar ao banco de dados.");

            return Ok("Conexão com o banco LAmourBeauty realizada com sucesso!");
        }
    }
}
