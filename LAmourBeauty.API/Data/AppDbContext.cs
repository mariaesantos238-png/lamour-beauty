
using Microsoft.EntityFrameworkCore;
using LAmourBeauty.API.Models;

namespace LAmourBeauty.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Cliente> Clientes { get; set; }
        public DbSet<Funcionario> Funcionarios { get; set; }
        public DbSet<Agendamento> Agendamentos { get; set; }
    }
}
