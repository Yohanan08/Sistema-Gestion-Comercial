using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class ClienteData
    {
        // 1. REGISTRAR CLIENTE
        public static bool registrarCliente(Cliente oCliente)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_clientes_registrar '{oCliente.tipo_persona}', '{oCliente.razon_social}', '{oCliente.nit_cc}', '{oCliente.direccion}', '{oCliente.telefono}', '{oCliente.correo}', '{oCliente.categoria}', {oCliente.cupo_credito}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            else
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return true;
            }
        }

        // 2. ACTUALIZAR CLIENTE
        public static bool actualizarCliente(Cliente oCliente)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_clientes_actualizar {oCliente.id_cliente}, '{oCliente.tipo_persona}', '{oCliente.razon_social}', '{oCliente.nit_cc}', '{oCliente.direccion}', '{oCliente.telefono}', '{oCliente.correo}', '{oCliente.categoria}', {oCliente.cupo_credito}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            else
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return true;
            }
        }

        // 3. ELIMINAR CLIENTE
        public static bool eliminarCliente(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_clientes_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            else
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return true;
            }
        }

        // 4. LISTAR CLIENTES
        public static List<Cliente> Listar()
        {
            List<Cliente> oListaCliente = new List<Cliente>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_clientes_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oListaCliente.Add(new Cliente()
                    {
                        id_cliente = Convert.ToInt32(dr["id_cliente"]),
                        tipo_persona = dr["tipo_persona"].ToString(),
                        razon_social = dr["razon_social"].ToString(),
                        nit_cc = dr["nit_cc"].ToString(),
                        telefono = dr["telefono"]?.ToString(),
                        correo = dr["correo"]?.ToString(),
                        categoria = dr["categoria"].ToString(),
                        cupo_credito = Convert.ToDecimal(dr["cupo_credito"]),
                        saldo_actual = Convert.ToDecimal(dr["saldo_actual"])
                    });
                }
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                return oListaCliente;
            }
            else
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                return oListaCliente;
            }
        }

        // 5. OBTENER CLIENTE
        public static List<Cliente> Obtener(int id)
        {
            List<Cliente> oListaCliente = new List<Cliente>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_clientes_consultar @id_cliente = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oListaCliente.Add(new Cliente()
                    {
                        id_cliente = Convert.ToInt32(dr["id_cliente"]),
                        tipo_persona = dr["tipo_persona"].ToString(),
                        razon_social = dr["razon_social"].ToString(),
                        nit_cc = dr["nit_cc"].ToString(),
                        direccion = dr["direccion"]?.ToString(),
                        telefono = dr["telefono"]?.ToString(),
                        correo = dr["correo"]?.ToString(),
                        categoria = dr["categoria"].ToString(),
                        cupo_credito = Convert.ToDecimal(dr["cupo_credito"]),
                        saldo_actual = Convert.ToDecimal(dr["saldo_actual"]),
                        fecha_registro = Convert.ToDateTime(dr["fecha_registro"])
                    });
                }
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                return oListaCliente;
            }
            else
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                return oListaCliente;
            }
        }
    }
}