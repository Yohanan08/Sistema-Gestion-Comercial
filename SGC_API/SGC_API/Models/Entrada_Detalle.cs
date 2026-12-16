using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Entrada_Detalle
    {
        public int id_detalle { get; set; }
        public int id_entrada { get; set; }
        public int id_producto { get; set; }
        public int cantidad { get; set; }
        public DateTime? fecha_vencimiento { get; set; }
    }
}