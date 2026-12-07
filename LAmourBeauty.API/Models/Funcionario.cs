
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LAmourBeauty.API.Models
{
    [Table("funcionarios")]
    public class Funcionario
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Nome { get; set; } = string.Empty;

        [Required]
        [StringLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [StringLength(255)]
        [Column("senha_hash")]
        public string SenhaHash { get; set; } = string.Empty;
        [Required]
        [StringLength(20)]
        public string Perfil { get; set; } = "Funcionario";

        public bool Ativo { get; set; } = true;
    }
}
