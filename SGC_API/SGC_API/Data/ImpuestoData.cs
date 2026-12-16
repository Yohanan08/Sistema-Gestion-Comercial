using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class ImpuestoData
    {
        // 1. REGISTRAR IMPUESTO
        public static bool registrarImpuesto(Impuesto oImpuesto)
        {
            ConexionBD objEst = new ConexionBD();
            string fechaVig = $"'{oImpuesto.fecha_vigencia_desde:yyyy-MM-dd}'";
            string sentencia = $"EXECUTE usp_impuestos_registrar '{oImpuesto.nombre}', {oImpuesto.porcentaje}, {fechaVig}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 2. ACTUALIZAR IMPUESTO
        public static bool actualizarImpuesto(Impuesto oImpuesto)
        {
            ConexionBD objEst = new ConexionBD();
            string fechaVig = $"'{oImpuesto.fecha_vigencia_desde:yyyy-MM-dd}'";
            string sentencia = $"EXECUTE usp_impuestos_actualizar {oImpuesto.id_impuesto}, '{oImpuesto.nombre}', {oImpuesto.porcentaje}, {fechaVig}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 3. ELIMINAR IMPUESTO
        public static bool eliminarImpuesto(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_impuestos_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 4. LISTAR IMPUESTOS
        public static List<Impuesto> Listar()
        {
            List<Impuesto> oLista = new List<Impuesto>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_impuestos_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Impuesto()
                    {
                        id_impuesto = Convert.ToInt32(dr["id_impuesto"]),
                        nombre = dr["nombre"].ToString(),
                        porcentaje = Convert.ToDecimal(dr["porcentaje"]),
                        fecha_vigencia_desde = Convert.ToDateTime(dr["fecha_vigencia_desde"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER IMPUESTO POR ID
        public static List<Impuesto> Obtener(int id)
        {
            List<Impuesto> oLista = new List<Impuesto>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_impuestos_consultar @id_impuesto = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Impuesto()
                    {
                        id_impuesto = Convert.ToInt32(dr["id_impuesto"]),
                        nombre = dr["nombre"].ToString(),
                        porcentaje = Convert.ToDecimal(dr["porcentaje"]),
                        fecha_vigencia_desde = Convert.ToDateTime(dr["fecha_vigencia_desde"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}