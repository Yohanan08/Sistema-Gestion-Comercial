using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Pedido
    {
        public int id_pedido { get; set; }
        public int id_cotizacion { get; set; }
        public int id_cliente { get; set; }
        public string estado { get; set; }
        public int? aprobado_por { get; set; }
        public DateTime fecha_creacion { get; set; }
        public DateTime? fecha_aprobacion { get; set; }
    }
}