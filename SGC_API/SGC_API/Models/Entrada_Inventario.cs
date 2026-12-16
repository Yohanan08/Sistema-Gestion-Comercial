using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Entrada_Inventario
    {
        public int id_entrada { get; set; }
        public int id_proveedor { get; set; }
        public string numero_factura { get; set; }
        public int id_usuario { get; set; }
        public DateTime fecha { get; set; }
        public string documento_url { get; set; }
    }
}