
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LAmourBeauty.API.Models
{
    [Table("agendamentos")]
    public class Agendamento
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [Column("cliente_id")]
        public int ClienteId { get; set; }

        [Required]
        [Column("funcionario_id")]
        public int FuncionarioId { get; set; }

        [Required]
        [StringLength(150)]
        public string Procedimento { get; set; } = string.Empty;

        [Column(TypeName = "decimal(10,2)")]
        public decimal Valor { get; set; }

        [Required]
        [Column("duracao_minutos")]
        public int DuracaoMinutos { get; set; }

        [Required]
        [Column("data")]
        public DateTime Data { get; set; }

        [Required]
        [Column("horario_inicio")]
        public TimeSpan HorarioInicio { get; set; }

        [Required]
        [StringLength(20)]
        public string Status { get; set; } = "Agendado";

        [ForeignKey("ClienteId")]
        public Cliente? Cliente { get; set; }

        [ForeignKey("FuncionarioId")]
        public Funcionario? Funcionario { get; set; }
    }
}
