using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Movimiento_Inventario
    {
        public int id_movimiento { get; set; }
        public int id_producto { get; set; }
        public string tipo { get; set; }
        public int cantidad { get; set; }
        public DateTime fecha { get; set; }
        public string referencia_tipo { get; set; }
        public int? referencia_id { get; set; }
    }
}