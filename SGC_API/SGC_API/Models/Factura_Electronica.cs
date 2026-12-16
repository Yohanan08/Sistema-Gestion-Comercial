using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Factura_Electronica
    {
        public int id_factura { get; set; }
        public int id_pedido { get; set; }
        public int id_cliente { get; set; }
        public string cufe { get; set; }
        public string xml_ubl { get; set; }
        public string estado_dian { get; set; }
        public decimal subtotal { get; set; }
        public decimal iva { get; set; }
        public decimal retefuente { get; set; }
        public decimal reteiva { get; set; }
        public decimal total { get; set; }
        public DateTime fecha_emision { get; set; }
    }
}