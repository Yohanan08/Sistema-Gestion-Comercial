using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Cliente
    {
        public int id_cliente { get; set; }
        public string tipo_persona { get; set; }
        public string razon_social { get; set; }
        public string nit_cc { get; set; }
        public string direccion { get; set; }
        public string telefono { get; set; }
        public string correo { get; set; }
        public string categoria { get; set; }
        public decimal cupo_credito { get; set; }
        public decimal saldo_actual { get; set; }
        public DateTime fecha_registro { get; set; }
    }
}