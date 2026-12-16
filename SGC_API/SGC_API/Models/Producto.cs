using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Producto
    {
        public int id_producto { get; set; }
        public string referencia { get; set; }
        public string nombre { get; set; }
        public string descripcion { get; set; }
        public string unidad_medida { get; set; }
        public decimal precio_base { get; set; }
        public string ficha_tecnica_url { get; set; }
        public bool es_quimico { get; set; }
        public int stock_minimo { get; set; }
        public int stock_actual { get; set; }
        public bool activo { get; set; }
    }
}