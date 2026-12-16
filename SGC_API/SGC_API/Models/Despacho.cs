using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Despacho
    {
        public int id_despacho { get; set; }
        public int id_pedido { get; set; }
        public int id_usuario { get; set; }
        public string numero_remision { get; set; }
        public DateTime fecha { get; set; }
        public string observaciones { get; set; }
    }
}