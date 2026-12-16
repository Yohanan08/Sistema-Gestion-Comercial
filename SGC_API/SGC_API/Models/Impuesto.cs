using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Impuesto
    {
        public int id_impuesto { get; set; }
        public string nombre { get; set; }
        public decimal porcentaje { get; set; }
        public DateTime fecha_vigencia_desde { get; set; }
    }
}