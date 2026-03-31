using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace KozossegAPI.Model
{
    [Table("Diak")]
    public class Diak
    {
        [Key]
        [Column("diak_id")]
        public int diak_id { get; set; }

        [Column("nev")]
        public required string nev { get; set; }

        [Column("email")]
        public required string email { get; set; }

        [Column("jelszo")]
        public required string jelszo { get; set; }

        [Column("iskola")]
        public string? iskola { get; set; } // Kötelezővé tettük

        [Column("telefonszam")]
        public string? telefonszam { get; set; } // Ez is kötelező lett

        [Column("igazolas_pdf")]
        public string? igazolas_pdf { get; set; }

        [Column("ledolgozott_ora")]
        public int ledolgozott_ora { get; set; } = 0;

        [Column("is_active")]
        public int is_active { get; set; } // int-ként kezeljük a TINYINT-et
        [Column("verification_token")]
        public string? verification_token { get; set; }     
    }
}
