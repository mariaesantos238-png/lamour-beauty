
using LAmourBeauty.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace LAmourBeauty.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(
            AppDbContext context,
            IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public class LoginRequest
        {
            public string Email { get; set; } = string.Empty;
            public string Senha { get; set; } = string.Empty;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginRequest dados)
        {
            var funcionario = await _context.Funcionarios
                .FirstOrDefaultAsync(f =>
                    f.Email == dados.Email && f.Ativo);

            if (funcionario == null)
                return Unauthorized("E-mail ou senha inválidos.");

            bool senhaValida = BCrypt.Net.BCrypt.Verify(
                dados.Senha,
                funcionario.SenhaHash);
           

            if (!senhaValida)
                return Unauthorized("E-mail ou senha inválidos.");

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier,
                    funcionario.Id.ToString()),

                new Claim(ClaimTypes.Name,
                    funcionario.Nome),

                new Claim(ClaimTypes.Role,
                    funcionario.Perfil)
            };

            var chave = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(
                    _configuration["Jwt:Key"]!));

            var credenciais = new SigningCredentials(
                chave,
                SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(8),
                signingCredentials: credenciais
            );

            return Ok(new
            {
                mensagem = "Login realizado com sucesso!",
                token = new JwtSecurityTokenHandler()
                    .WriteToken(token),
                funcionario = new
                {
                    funcionario.Id,
                    funcionario.Nome,
                    funcionario.Email,
                    funcionario.Perfil
                }
            });
        }

        

    }
}

