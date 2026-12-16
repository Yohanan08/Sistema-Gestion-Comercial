using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Cotizacion
    {
        public int id_cotizacion { get; set; }
        public int id_cliente { get; set; }
        public int id_usuario { get; set; }
        public DateTime fecha { get; set; }
        public string estado { get; set; }
        public decimal subtotal { get; set; }
        public decimal iva { get; set; }
        public decimal total { get; set; }
    }
}